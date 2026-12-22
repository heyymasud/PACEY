// Slot terjadwal per pengguna (arsitektur § 5): dihitung dari waktu lokal, dipicu job `tick` tiap 5 menit.
import type { PgBoss } from "pg-boss";
import { getConfig } from "../config";
import { getSystemDb } from "../db";
import { enqueueForUser, type JobName, JOBS } from "../jobs";
import { DAY_MINUTES, localClock, parseTimeOfDay } from "../time";

const TICK_MINUTES = 5;
// BR-DAT-01: tiap 15 menit, hanya 05.00–21.00 waktu lokal.
const POLL_EVERY_MINUTES = 15;
const POLL_FROM = 5 * 60;
const POLL_UNTIL = 21 * 60;
const RECONCILE_AT = 3 * 60;
// FR-DAT-02: jam gowes −60 menit, ulang 2 jam kemudian.
const WELLNESS_BEFORE_RIDE = 60;
const WELLNESS_RETRY_AFTER = 120;

export type ScheduledUser = { userId: string; timezone: string; rideTime: string; polling: boolean; needsHistory: boolean };
export type DueJob = { job: JobName; slot: string; data?: object };

/** Job yang slotnya jatuh di dalam jendela tick ini. */
export function findDueJobs(user: ScheduledUser, now: Date): DueJob[] {
  const { date, minutes } = localClock(now, user.timezone);
  const isDue = (slot: number) => (minutes - slot + 2 * DAY_MINUTES) % DAY_MINUTES < TICK_MINUTES;
  const wellnessAt = parseTimeOfDay(user.rideTime) - WELLNESS_BEFORE_RIDE;
  const due: DueJob[] = [];
  if (user.polling && minutes >= POLL_FROM && minutes < POLL_UNTIL && minutes % POLL_EVERY_MINUTES < TICK_MINUTES) {
    due.push({ job: JOBS.poll, slot: `${date}:${Math.floor(minutes / POLL_EVERY_MINUTES)}` });
  }
  // Impor yang gagal permanen dicoba lagi tiap hari; setelah berhasil ia menjalankan rekonsiliasi sendiri.
  if (isDue(RECONCILE_AT)) due.push({ job: user.needsHistory ? JOBS.importHistory : JOBS.reconcile, slot: date });
  if (isDue(wellnessAt)) due.push({ job: JOBS.wellness, slot: `${date}:pagi`, data: { reason: "pagi" } });
  if (isDue(wellnessAt + WELLNESS_RETRY_AFTER)) due.push({ job: JOBS.wellness, slot: `${date}:ulang`, data: { reason: "ulang" } });
  return due;
}

export async function enqueueDueJobs(boss: PgBoss, now = new Date()): Promise<void> {
  const defaultRideTime = String(await getConfig("ntf.default_ride_time"));
  const rows = await getSystemDb()
    .selectFrom("connection as c")
    .innerJoin("athlete as a", "a.user_id", "c.user_id")
    .leftJoin("profile as p", "p.user_id", "c.user_id")
    .select(["c.user_id", "c.method", "c.poll_fallback", "c.history_imported_at", "a.timezone", "p.ride_time"])
    .where("c.status", "=", "terhubung")
    .where("a.status", "=", "aktif")
    .execute();
  for (const row of rows) {
    const user = { userId: row.user_id, timezone: row.timezone, rideTime: row.ride_time ?? defaultRideTime, polling: row.method === "api_key" || row.poll_fallback, needsHistory: row.history_imported_at === null };
    // Polling yang gagal tidak diulang: slot berikutnya 15 menit lagi (AC-DAT-02).
    for (const { job, slot, data } of findDueJobs(user, now)) await enqueueForUser(boss, job, user.userId, slot, data, job === JOBS.poll ? { retryLimit: 0 } : {});
  }
}
