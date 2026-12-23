// Mode jeda (FR-PRG-09, BR-PRG-08): sesi dibatalkan, minggu program tidak maju, lalu lanjut dengan beban diturunkan.
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { closeOpenSessions } from "../session/apply";
import { SessionStateError } from "../session/errors";
import { addDays, localClock } from "../time";
import { mondayOf, targetWeekStart, weekdayOf } from "./week";

export const pauseSchema = z.object({ reason: z.enum(["sakit", "cedera", "lainnya"]) });
/** Minggu yang lebih dari separuhnya dijeda tidak dihitung sebagai minggu program. */
const PAUSED_WEEK_DAYS = 4;
const DAY_MS = 86_400_000;

export type PauseReason = z.infer<typeof pauseSchema>["reason"];

/** Tap ulang tidak membuat jeda kedua. */
export async function applyPause(trx: Transaction<DB>, userId: string, reason: PauseReason, now: Date): Promise<void> {
  const { locked_reason } = await trx.selectFrom("athlete").select("locked_reason").forUpdate().executeTakeFirstOrThrow();
  if (locked_reason !== null) throw new SessionStateError("Program sedang dikunci, jadi tidak perlu dijeda.");
  if (await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst()) return;
  const { date } = await readLocalClock(trx, now);
  await trx.insertInto("pause").values({ user_id: userId, reason, started_at: now }).execute();
  await closeOpenSessions(trx, date, now);
  await trx.updateTable("action_card").set({ status: "expired" }).where("status", "=", "pending").where("kind", "in", ["ganti", "cuaca", "geser", "jeda"]).execute();
}

export const startPause = (userId: string, reason: PauseReason, now = new Date()): Promise<void> => withUser(userId, (trx) => applyPause(trx, userId, reason, now));

/** true = baru dilanjutkan; pemanggil menyusun ulang sisa minggunya. */
export async function applyResume(trx: Transaction<DB>, now: Date): Promise<boolean> {
  await trx.selectFrom("athlete").select("user_id").forUpdate().execute();
  const ended = await trx.updateTable("pause").set({ ended_at: now }).where("ended_at", "is", null).returning("id").executeTakeFirst();
  if (ended) await trx.updateTable("action_card").set({ status: "expired" }).where("status", "=", "pending").where("kind", "=", "lanjut").execute();
  return ended !== undefined;
}

export const endPause = (userId: string, now = new Date()): Promise<boolean> => withUser(userId, (trx) => applyResume(trx, now));

export type PauseSpan = { from: string; until: string };

/** Jeda yang sudah selesai, dalam tanggal lokal. `until` = hari melanjutkan (sudah tidak dijeda). */
export async function readPauses(trx: Transaction<DB>, timezone: string): Promise<(PauseSpan & { resumeWeek: string })[]> {
  const rows = await trx.selectFrom("pause").select(["started_at", sql<Date>`ended_at`.as("ended_at")]).where("ended_at", "is not", null).orderBy("ended_at").execute();
  return rows.map((row) => {
    const end = localClock(row.ended_at, timezone);
    return { from: localClock(row.started_at, timezone).date, until: end.date, resumeWeek: targetWeekStart(end) };
  });
}

const daysBetween = (from: string, until: string) => Math.round((Date.parse(until) - Date.parse(from)) / DAY_MS);

export function isWeekPaused(weekStart: string, pauses: PauseSpan[]): boolean {
  const days = [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(weekStart, day));
  return days.filter((day) => pauses.some(({ from, until }) => day >= from && day < until)).length >= PAUSED_WEEK_DAYS;
}

/** Senin minggu kalender penuh terakhir sebelum jeda. */
const weekBefore = (from: string) => addDays(mondayOf(from), -7);

/** Sisa minggu yang lebih pendek dari ini belum dihitung sebagai "minggu pertama" setelah jeda (keputusan pemilik 2026-12-23). */
const FIRST_WEEK_MIN_DAYS = 4;

/**
 * Jeda yang membuat `weekStart` diringankan (BR-PRG-08), atau null. Kambuh sebelum sempat satu minggu penuh = satu jeda dengan hari yang dijumlahkan,
 * jadi beban acuannya selalu dari minggu latihan yang utuh.
 */
export function findResume(weekStart: string, pauses: Awaited<ReturnType<typeof readPauses>>): { pauseDays: number; loadWeek: string } | null {
  const merged: { from: string; until: string; resumeWeek: string; days: number }[] = [];
  for (const span of pauses.filter(({ from, until }) => from < until)) {
    const last = merged.at(-1);
    const days = daysBetween(span.from, span.until);
    if (last && weekBefore(span.from) < last.until) merged[merged.length - 1] = { ...span, from: last.from, days: last.days + days };
    else merged.push({ ...span, days });
  }
  const isFirst = ({ until, resumeWeek }: (typeof merged)[number]) => resumeWeek === weekStart
    || (resumeWeek === addDays(weekStart, -7) && resumeWeek === mondayOf(until) && 7 - weekdayOf(until) < FIRST_WEEK_MIN_DAYS);
  const ended = merged.findLast(isFirst);
  return ended ? { pauseDays: ended.days, loadWeek: weekBefore(ended.from) } : null;
}
