// Slot terjadwal per pengguna (arsitektur § 5): dihitung dari waktu lokal, dipicu job `tick` tiap 5 menit.
import type { PgBoss } from "pg-boss";
import { sql } from "kysely";
import { getConfig } from "../config";
import { getSystemDb } from "../db";
import { enqueueForUser, type JobName, JOBS } from "../jobs";
import { ONBOARDING_DONE } from "../profile/onboarding";
import { OPEN_STATUSES } from "../session/status";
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
// Arsitektur § 5: penyesuaian harian jam gowes −45 menit, pengingat tidak aktif 10.00.
const MORNING_BEFORE_RIDE = 45;
const INACTIVITY_AT = 10 * 60;
// FR-GAM-03: misi baru Senin 00.00; hari istirahat yang baru lewat ikut dihitung. FR-GAM-05: rapor tanggal 1.
const PROGRESS_AT = 0;
const MONTHLY_AT = 8 * 60;

export type ScheduledUser = { userId: string; timezone: string; rideTime: string; polling: boolean; needsHistory: boolean; connected: boolean; coached: boolean; needsProgress: boolean; eveningTime: string };
export type DueJob = { job: JobName; slot: string; data?: object };

/** Job yang slotnya jatuh di dalam jendela tick ini. */
export function findDueJobs(user: ScheduledUser, now: Date): DueJob[] {
  const { date, minutes } = localClock(now, user.timezone);
  const isDue = (slot: number) => (minutes - slot + 2 * DAY_MINUTES) % DAY_MINUTES < TICK_MINUTES;
  const wellnessAt = parseTimeOfDay(user.rideTime) - WELLNESS_BEFORE_RIDE;
  const due: DueJob[] = [];
  if (user.coached) {
    const daily: [number, JobName][] = [[parseTimeOfDay(user.rideTime) - MORNING_BEFORE_RIDE, JOBS.morning], [parseTimeOfDay(user.eveningTime), JOBS.evening], [INACTIVITY_AT, JOBS.inactivity]];
    for (const [at, job] of daily) if (isDue(at)) due.push({ job, slot: date });
    // FR-GAM-06: pengguna lama tanpa catatan XP dihitung mundur di tick berikutnya.
    if (isDue(PROGRESS_AT) || user.needsProgress) due.push({ job: JOBS.progress, slot: date });
    if (date.endsWith("-01") && isDue(MONTHLY_AT)) due.push({ job: JOBS.monthly, slot: date });
  }
  if (!user.connected) return due;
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
  const eveningTime = String(await getConfig("wea.evening_notify_time"));
  const rows = await getSystemDb()
    .selectFrom("athlete as a")
    .leftJoin("connection as c", "c.user_id", "a.user_id")
    .leftJoin("profile as p", "p.user_id", "a.user_id")
    .leftJoin("avatar_state as v", "v.user_id", "a.user_id")
    .select(["a.user_id", "a.onboarding_step", "c.status", "c.method", "c.poll_fallback", "c.history_imported_at", "a.timezone", "p.ride_time", "v.tier"])
    // Sesi hari ini yang jamnya dipindah lewat usulan cuaca: pesan pagi mengikuti jam barunya.
    .select((eb) => eb.selectFrom("session as s").select("s.ride_time").whereRef("s.user_id", "=", "a.user_id").where("s.status", "in", OPEN_STATUSES).where("s.ride_time", "is not", null)
      .where("s.date", "=", sql<Date>`(${now}::timestamptz at time zone a.timezone)::date`).limit(1).as("session_time"))
    .where("a.status", "=", "aktif")
    .execute();
  for (const row of rows) {
    const user = {
      userId: row.user_id, timezone: row.timezone, rideTime: row.session_time ?? row.ride_time ?? defaultRideTime, eveningTime, polling: row.method === "api_key" || row.poll_fallback === true,
      needsHistory: row.history_imported_at === null, connected: row.status === "terhubung", coached: row.onboarding_step >= ONBOARDING_DONE, needsProgress: row.tier === null,
    };
    // Polling yang gagal tidak diulang: slot berikutnya 15 menit lagi (AC-DAT-02).
    for (const { job, slot, data } of findDueJobs(user, now)) await enqueueForUser(boss, job, user.userId, slot, data, job === JOBS.poll ? { retryLimit: 0 } : {});
  }
}
