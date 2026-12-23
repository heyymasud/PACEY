// Ganti sesi lewat kartu aksi: program baru berubah setelah pengguna menyetujui (FR-PRG-07, BR-PRG-14; arsitektur § 6.3).
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { getNumberConfig } from "../config";
import { getSystemDb, withUser } from "../db";
import type { DB } from "../db/types";
import { SESSION_LIBRARY } from "../rules/program";
import { checkReplacement, proposeReplacement, type Replacement, type ReplaceReason, violatedRules } from "../rules/session-change";
import { assertChangeable, isChangeable, lockForChange, readContext, type SessionContext } from "./context";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "./errors";

const TTL_KEY = "cht.card_ttl_h";
const HOUR_MS = 3_600_000;

const kindSchema = z.enum(["istirahat", "pemulihan", "endurance", "ride_panjang", "tempo", "interval"]);
const payloadSchema = z.object({
  sessionId: z.string(),
  from: z.object({ kind: kindSchema, durationMin: z.number() }),
  to: z.object({ kind: kindSchema, durationMin: z.number(), zoneTarget: z.number().nullable(), blocks: z.array(z.object({ minutes: z.number(), zone: z.union([z.literal(3), z.literal(4)]) })), explanation: z.string() }),
});
export type ReplaceCard = { id: string; kind: "ganti"; payload: z.infer<typeof payloadSchema> };

const check = ({ session, sessions, maxMinutes }: SessionContext, to: Replacement) => checkReplacement(session, to, sessions.filter(({ id }) => id !== session.id), maxMinutes);
const pendingCards = (trx: Transaction<DB>, sessionId: string) => trx.selectFrom("action_card").select(["id", "payload"]).where("kind", "=", "ganti").where("status", "=", "pending").where(sql`payload->>'sessionId'`, "=", sessionId);

export async function readPendingCard(trx: Transaction<DB>, sessionId: string, now: Date): Promise<ReplaceCard | null> {
  const oldest = new Date(now.getTime() - (await getNumberConfig(TTL_KEY)) * HOUR_MS);
  const card = await pendingCards(trx, sessionId).where("created_at", ">", oldest).orderBy("id", "desc").limit(1).executeTakeFirst();
  return card ? { id: card.id, kind: "ganti", payload: payloadSchema.parse(card.payload) } : null;
}

/** Usulan baru menggantikan usulan sesi itu yang belum diputuskan. */
export async function requestReplacement(userId: string, sessionId: string, reason: ReplaceReason, now = new Date()): Promise<ReplaceCard> {
  return withUser(userId, async (trx) => {
    await lockForChange(trx);
    const context = await readContext(trx, sessionId, now);
    assertChangeable(context);
    const { kind, durationMin } = context.session;
    const to = proposeReplacement(context.session, reason);
    const violations = check(context, to);
    if (violations.length > 0) throw new RuleViolationError(violations);
    await trx.updateTable("action_card").set({ status: "expired" }).where("id", "in", pendingCards(trx, sessionId).clearSelect().select("id")).execute();
    const payload = { sessionId, from: { kind, durationMin }, to };
    const { id } = await trx.insertInto("action_card").values({ user_id: userId, kind: "ganti", payload: JSON.stringify(payload), validation: JSON.stringify({ rules: [] }), created_at: now }).returning("id").executeTakeFirstOrThrow();
    return { id, kind: "ganti", payload };
  });
}

export type Decision = { status: "accepted"; sessionId: string } | { status: "rejected" } | { status: "invalid"; rules: string[] };

export async function decideCard(userId: string, cardId: string, decision: "accept" | "reject", now = new Date()): Promise<Decision> {
  const ttlMs = (await getNumberConfig(TTL_KEY)) * HOUR_MS;
  return withUser(userId, async (trx) => {
    await lockForChange(trx);
    const card = await trx.selectFrom("action_card").select(["payload", "status", "created_at"]).where("id", "=", cardId).where("kind", "=", "ganti").executeTakeFirst();
    if (!card) throw new SessionNotFoundError();
    if (card.status !== "pending" || now.getTime() - card.created_at.getTime() > ttlMs) throw new SessionStateError("Usulan ini sudah tidak berlaku. Minta usulan baru.");
    const close = (status: Decision["status"], rules: string[] = []) => trx.updateTable("action_card").set({ status, decided_at: now, validation: JSON.stringify({ rules }) }).where("id", "=", cardId).execute();
    if (decision === "reject") {
      await close("rejected");
      return { status: "rejected" };
    }
    const { sessionId, from, to } = payloadSchema.parse(card.payload);
    // Program bisa berubah sejak usulan dibuat: periksa ulang terhadap keadaan sekarang.
    const context = await readContext(trx, sessionId, now).catch((error: unknown) => { if (error instanceof SessionNotFoundError) return null; throw error; });
    const stale = !context || !isChangeable(context) || context.session.kind !== from.kind || context.session.durationMin !== from.durationMin;
    const rules = stale ? ["BR-PRG-14"] : violatedRules(check(context, to));
    if (!context || rules.length > 0) {
      await close("invalid", rules);
      return { status: "invalid", rules };
    }
    const { session } = context;
    await trx.updateTable("session").set({ status: "diganti", updated_at: now }).where("id", "=", sessionId).execute();
    const { id } = await trx.insertInto("session").values({
      program_week_id: session.programWeekId, user_id: userId, date: session.date, kind: to.kind, category: SESSION_LIBRARY[to.kind].category, duration_min: to.durationMin,
      zone_target: to.zoneTarget, blocks: JSON.stringify(to.blocks), explanation: to.explanation, changed_by: "pengguna", replaces_session_id: sessionId,
    }).returning("id").executeTakeFirstOrThrow();
    await close("accepted");
    return { status: "accepted", sessionId: id };
  });
}

/** Dipanggil `tick`: umur melebihi batas, atau tanggal sesinya sudah lewat di zona waktu pengguna (§ 6.3). */
export async function expireCards(now = new Date()): Promise<void> {
  const oldest = new Date(now.getTime() - (await getNumberConfig(TTL_KEY)) * HOUR_MS);
  await sql`update action_card c set status = 'expired' from athlete a
    where a.user_id = c.user_id and c.status = 'pending' and (c.created_at < ${oldest} or exists (
      select 1 from session s where s.user_id = c.user_id and s.id = (c.payload->>'sessionId')::bigint and s.date < (${now}::timestamptz at time zone a.timezone)::date))`.execute(getSystemDb());
}
