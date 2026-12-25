// Kartu aksi: menyimpan usulan dan keputusannya. Program baru berubah setelah pengguna menyetujui (BR-CHT-02, BR-PRG-14; arsitektur § 6.3).
import { t } from "../i18n";
import { type Kysely, sql, type Transaction } from "kysely";
import { z } from "zod";
import { getSystemDb, lockAthlete, withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { insertEvent } from "../event";
import { readMainEventFrom } from "../event/read";
import { eventCardSchema } from "../event/schema";
import { applyPause, applyResume, pauseSchema } from "../program/pause";
import { SESSION_KINDS } from "../rules/program";
import { checkReplacement, violatedRules } from "../rules/session-change";
import { replaceSession } from "./apply";
import { isChangeable, lockForChange, oldestValidCard, readContext, type SessionContext } from "./context";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "./errors";
import { acceptFuelLevel, FUEL_LEVEL_CARD } from "./fueling-card";
import { applyMove, assertCanMove } from "./move";
import { acceptWeatherCard, weatherPayloadSchema } from "./weather-card";
import { saveZones, writeZones } from "./zone-card";

const UNCHANGED_RULE = "BR-PRG-14";

const kindSchema = z.enum(SESSION_KINDS);
const sizeSchema = z.object({ kind: kindSchema, durationMin: z.number() });
export const replacePayloadSchema = z.object({
  sessionId: z.string(),
  from: sizeSchema.extend({ date: z.string().optional() }),
  to: sizeSchema.extend({ zoneTarget: z.number().nullable(), blocks: z.array(z.object({ minutes: z.number(), zone: z.union([z.literal(3), z.literal(4)]) })), explanation: z.string() }),
});
const movePayloadSchema = z.object({ sessionId: z.string(), from: sizeSchema.extend({ date: z.string() }), to: z.object({ date: z.string(), swapKind: kindSchema.nullable() }) });

/** Isi kartu per jenisnya; dipakai saat menyimpan dan membaca. */
export type CardContent =
  | { kind: "ganti"; payload: z.infer<typeof replacePayloadSchema> }
  | { kind: "geser"; payload: z.infer<typeof movePayloadSchema> }
  | { kind: "jeda"; payload: z.infer<typeof pauseSchema> }
  | { kind: "lanjut"; payload: Record<string, never> }
  | { kind: "event"; payload: z.infer<typeof eventCardSchema> };

export const parseCard = ({ kind, payload }: { kind: string; payload: unknown }): CardContent | null => {
  if (kind === "ganti") return { kind, payload: replacePayloadSchema.parse(payload) };
  if (kind === "geser") return { kind, payload: movePayloadSchema.parse(payload) };
  if (kind === "jeda") return { kind, payload: pauseSchema.parse(payload) };
  if (kind === "event") return { kind, payload: eventCardSchema.parse(payload) };
  return kind === "lanjut" ? { kind, payload: {} } : null;
};

/** Usulan baru menggantikan usulan sejenis yang belum diputuskan. */
export async function insertCard(trx: Transaction<DB>, userId: string, { kind, payload }: CardContent, now: Date): Promise<string> {
  const pending = trx.updateTable("action_card").set({ status: "expired" }).where("status", "=", "pending");
  await ("sessionId" in payload ? pending.where("kind", "in", ["ganti", "geser"]).where(sql`payload->>'sessionId'`, "=", payload.sessionId) : pending.where("kind", "=", kind)).execute();
  const { id } = await trx.insertInto("action_card").values({ user_id: userId, kind, payload: JSON.stringify(payload), validation: JSON.stringify({ rules: [] }), created_at: now }).returning("id").executeTakeFirstOrThrow();
  return id;
}

/** `sessionId` null = kartunya bukan soal satu sesi; `replan` = sisa minggunya harus disusun ulang. */
export type Decision = { status: "accepted"; sessionId: string | null; replan?: boolean } | { status: "rejected" } | { status: "invalid"; rules: string[] };
type Outcome = Extract<Decision, { status: "accepted" | "invalid" }>;

const accepted = (sessionId: string | null): Outcome => ({ status: "accepted", sessionId });
const invalid = (rules: string[] = [UNCHANGED_RULE]): Outcome => ({ status: "invalid", rules });

const isSameSession = (context: SessionContext | null, from: { kind: string; durationMin: number; date?: string }): context is SessionContext =>
  context !== null && isChangeable(context) && context.session.kind === from.kind && context.session.durationMin === from.durationMin && (from.date === undefined || context.session.date === from.date);

async function acceptMove(trx: Transaction<DB>, { sessionId, from, to }: z.infer<typeof movePayloadSchema>, context: SessionContext | null, now: Date): Promise<Outcome> {
  if (!isSameSession(context, from) || (context.sessions.find(({ date }) => date === to.date)?.kind ?? null) !== to.swapKind) return invalid();
  try {
    await assertCanMove(trx, context, to.date);
  } catch (error) {
    if (error instanceof RuleViolationError) return invalid(error.rules);
    if (error instanceof SessionStateError) return invalid();
    throw error;
  }
  await applyMove(trx, context, to.date, now);
  return accepted(sessionId);
}

async function acceptReplacement(trx: Transaction<DB>, { sessionId, from, to }: z.infer<typeof replacePayloadSchema>, context: SessionContext | null, now: Date): Promise<Outcome> {
  if (!isSameSession(context, from)) return invalid();
  const rules = violatedRules(checkReplacement(context.session, to));
  return rules.length > 0 ? invalid(rules) : accepted(await replaceSession(trx, sessionId, to, { changedBy: "pengguna", now }));
}

async function acceptEvent(trx: Transaction<DB>, userId: string, payload: z.infer<typeof eventCardSchema>, now: Date): Promise<Outcome> {
  // Event utama lain sudah dibuat sejak usulan ini: jangan menggesernya diam-diam (BR-EVT-01).
  if (payload.isMain && (await readMainEventFrom(trx, (await readLocalClock(trx, now)).date))) return invalid(["BR-EVT-01"]);
  try {
    const { replan } = await insertEvent(trx, userId, { ...payload, waterStationsKm: [], route: null }, now);
    return { status: "accepted", sessionId: null, replan };
  } catch (error) {
    if (error instanceof SessionStateError) return invalid();
    throw error;
  }
}

/** Program bisa berubah sejak usulan dibuat: semuanya diperiksa ulang terhadap keadaan sekarang. */
async function acceptCard(trx: Transaction<DB>, userId: string, row: { kind: string; payload: unknown }, now: Date): Promise<Outcome> {
  const readSession = (sessionId: string) => readContext(trx, sessionId, now).catch((error: unknown) => { if (error instanceof SessionNotFoundError) return null; throw error; });
  if (row.kind === "cuaca") {
    const payload = weatherPayloadSchema.parse(row.payload);
    const sessionId = await acceptWeatherCard(trx, payload, await readSession(payload.sessionId), now);
    return sessionId === null ? invalid() : accepted(sessionId);
  }
  if (row.kind === FUEL_LEVEL_CARD) return (await acceptFuelLevel(trx, now)) ? accepted(null) : invalid();
  const card = parseCard(row);
  if (!card) throw new SessionNotFoundError();
  switch (card.kind) {
    case "geser": return acceptMove(trx, card.payload, await readSession(card.payload.sessionId), now);
    case "ganti": return acceptReplacement(trx, card.payload, await readSession(card.payload.sessionId), now);
    case "jeda":
      await applyPause(trx, userId, card.payload.reason, now);
      return accepted(null);
    case "event": return acceptEvent(trx, userId, card.payload, now);
    case "lanjut": return (await applyResume(trx, now)) ? { status: "accepted", sessionId: null, replan: true } : invalid();
  }
}

async function readOpenCard(trx: Transaction<DB>, cardId: string, oldest: Date) {
  await lockForChange(trx);
  const card = await trx.selectFrom("action_card").select(["kind", "payload", "status", "created_at"]).where("id", "=", cardId).where("kind", "in", ["ganti", "cuaca", "geser", "jeda", "lanjut", "event", "zona", FUEL_LEVEL_CARD]).executeTakeFirst();
  if (!card) throw new SessionNotFoundError();
  if (card.status !== "pending" || card.created_at < oldest) throw new SessionStateError(t("Usulan ini sudah tidak berlaku. Minta usulan baru."));
  return card;
}

async function closeCard(trx: Transaction<DB>, cardId: string, outcome: Decision, now: Date): Promise<Decision> {
  const rules = outcome.status === "invalid" ? outcome.rules : [];
  await trx.updateTable("action_card").set({ status: outcome.status, decided_at: now, validation: JSON.stringify({ rules }) }).where("id", "=", cardId).execute();
  return outcome;
}

/** Zona ditulis ke intervals.icu di antara dua transaksi. Yang sudah tertulis selalu dicatat, walau kartunya berubah selama menunggu jaringan. */
async function acceptZones(userId: string, cardId: string, payload: unknown, now: Date): Promise<Decision> {
  const written = await writeZones(userId, payload);
  return withUser(userId, async (trx) => {
    await lockAthlete(trx);
    if (written) await saveZones(trx, written);
    return closeCard(trx, cardId, written ? accepted(null) : invalid(), now);
  });
}

export async function decideCard(userId: string, cardId: string, decision: "accept" | "reject", now = new Date()): Promise<Decision> {
  const oldest = await oldestValidCard(now);
  const decided = await withUser(userId, async (trx) => {
    const card = await readOpenCard(trx, cardId, oldest);
    if (decision === "reject") return closeCard(trx, cardId, { status: "rejected" }, now);
    return card.kind === "zona" ? { zones: card.payload } : closeCard(trx, cardId, await acceptCard(trx, userId, card, now), now);
  });
  return "zones" in decided ? acceptZones(userId, cardId, decided.zones, now) : decided;
}

/** Dipanggil `tick`: umur melebihi batas, atau tanggal sesinya sudah lewat di zona waktu pengguna (§ 6.3). */
export async function expireCards(now = new Date(), db: Kysely<DB> = getSystemDb()): Promise<void> {
  const oldest = await oldestValidCard(now);
  await sql`update action_card c set status = 'expired' from athlete a
    where a.user_id = c.user_id and c.status = 'pending' and (c.created_at < ${oldest} or exists (
      select 1 from session s where s.user_id = c.user_id and s.id = (c.payload->>'sessionId')::bigint and s.date < (${now}::timestamptz at time zone a.timezone)::date))`.execute(db);
}
