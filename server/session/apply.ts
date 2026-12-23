// Perubahan baris sesi yang dipakai bersama oleh ganti sesi, keselamatan, ride berat, dan cuaca (arsitektur § 6.3).
import { sql, type Transaction } from "kysely";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { type PlannedSession, SESSION_LIBRARY, type SessionKind } from "../rules/program";
import type { PlacedSession } from "../rules/session-change";
import { OPEN_STATUSES } from "./status";

/** Penyebab yang tersimpan di baris sesi buatan sistem. */
export const SAFETY_CAUSE = "keselamatan";
export const MISSED_CAUSE = "terlewat";
export const WEATHER_CAUSE = "cuaca";

type NewSession = Pick<PlannedSession, "kind" | "durationMin" | "zoneTarget" | "blocks"> & { explanation: string };
type Change = { changedBy: "sistem" | "pengguna"; cause?: string; now: Date };

export async function expireSessionCards(trx: Transaction<DB>, sessionId: string): Promise<void> {
  await trx.updateTable("action_card").set({ status: "expired" }).where("status", "=", "pending").where(sql`payload->>'sessionId'`, "=", sessionId).execute();
}

async function insertFrom(trx: Transaction<DB>, sessionId: string, to: NewSession, { changedBy, cause }: Change, moved: { date: string } | null): Promise<string> {
  const source = await trx.selectFrom("session").select(["program_week_id", "user_id", dateText("date").as("date"), dateText("original_date").as("original_date"), "ride_time"]).where("id", "=", sessionId).executeTakeFirstOrThrow();
  const place = moved ? { date: moved.date, original_date: source.date, status: "digeser" } : { date: source.date, original_date: source.original_date, ride_time: source.ride_time };
  const { id } = await trx.insertInto("session").values({
    program_week_id: source.program_week_id, user_id: source.user_id, ...place, kind: to.kind, category: SESSION_LIBRARY[to.kind].category, duration_min: to.durationMin,
    zone_target: to.zoneTarget, blocks: JSON.stringify(to.blocks), explanation: to.explanation, changed_by: changedBy, cause: cause ?? null, replaces_session_id: sessionId,
  }).returning("id").executeTakeFirstOrThrow();
  await expireSessionCards(trx, sessionId);
  return id;
}

/** Ganti isi sesi di hari yang sama. Baris lama tetap tersimpan. */
export async function replaceSession(trx: Transaction<DB>, sessionId: string, to: NewSession, change: Change): Promise<string> {
  const id = await insertFrom(trx, sessionId, to, change, null);
  await trx.updateTable("session").set({ status: "diganti", updated_at: change.now }).where("id", "=", sessionId).execute();
  return id;
}

/** Sesi terlewat dibuat ulang di hari lain (BR-PRG-05). Pemanggil sudah menandai baris lamanya `terlewat`. */
export const repeatSession = (trx: Transaction<DB>, sessionId: string, date: string, to: NewSession, change: Change) => insertFrom(trx, sessionId, to, change, { date });

/** Buang pengganti dan hidupkan lagi sesi aslinya, di jam yang terakhir dipilih pengguna. */
export async function restoreOriginal(trx: Transaction<DB>, replacement: { id: string; replacesId: string }, now: Date): Promise<void> {
  const { ride_time } = await trx.updateTable("session").set({ status: "dibatalkan", updated_at: now }).where("id", "=", replacement.id).returning("ride_time").executeTakeFirstOrThrow();
  await expireSessionCards(trx, replacement.id);
  await trx.updateTable("session").set((eb) => ({ status: eb.case().when("original_date", "is", null).then("terjadwal").else("digeser").end(), ride_time, updated_at: now })).where("id", "=", replacement.replacesId).execute();
}

/** Program berhenti (jeda atau kunci): yang sudah lewat ditutup sebagai terlewat supaya tidak dikejar setelah lanjut, sisanya dibatalkan. */
export async function closeOpenSessions(trx: Transaction<DB>, today: string, now: Date): Promise<void> {
  const close = (status: "terlewat" | "dibatalkan") => trx.updateTable("session").set({ status, updated_at: now }).where("status", "in", OPEN_STATUSES);
  await close("terlewat").where("date", "<", asDate(today)).where("category", "!=", "istirahat").execute();
  await close("dibatalkan").where("date", ">=", asDate(today)).execute();
}

/** Sesi asli yang sedang diringankan karena keselamatan. Bisa kembali kapan saja, jadi penempatan sesi berat memperhitungkannya (BR-PRG-02). */
export async function readEasedOriginals(trx: Transaction<DB>, from: string, until: string): Promise<(PlacedSession & { replacementId: string })[]> {
  const rows = await trx.selectFrom("session as r").innerJoin("session as o", "o.id", "r.replaces_session_id").select(["r.id as replacement_id", "o.id", dateText("o.date").as("date"), "o.kind", "o.duration_min"])
    .where("r.cause", "=", SAFETY_CAUSE).where("r.status", "in", OPEN_STATUSES).whereRef("r.date", "=", "o.date").where("r.date", ">=", asDate(from)).where("r.date", "<=", asDate(until)).execute();
  return rows.map((row) => ({ replacementId: row.replacement_id, id: row.id, date: row.date, kind: row.kind as SessionKind, durationMin: row.duration_min }));
}
