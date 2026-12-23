// Pemicu weekly.plan dari tick (BR-NTF-01). Berdasarkan keadaan, bukan jendela 5 menit: worker yang mati Minggu malam mengejar sendiri.
import type { PgBoss } from "pg-boss";
import { getSystemDb } from "../db";
import { asDate } from "../db/dates";
import { enqueueForUser, JOBS } from "../jobs";
import { ONBOARDING_DONE } from "../profile/onboarding";
import { localClock } from "../time";
import { isWeekGutted } from "./gutted";
import { targetWeekStart } from "./week";

/** ponytail: satu query per pengguna tiap tick; gabungkan bila pengguna sudah ratusan. */
export async function enqueueDuePrograms(boss: PgBoss, now = new Date()): Promise<void> {
  const db = getSystemDb();
  const athletes = await db.selectFrom("athlete as a").select(["a.user_id", "a.timezone"])
    .where("a.status", "=", "aktif").where("a.onboarding_step", ">=", ONBOARDING_DONE).where("a.locked_reason", "is", null)
    .where((eb) => eb.not(eb.exists(eb.selectFrom("pause").select("id").whereRef("pause.user_id", "=", "a.user_id").where("ended_at", "is", null)))).execute();
  for (const { user_id, timezone } of athletes) {
    const clock = localClock(now, timezone);
    const weekStart = targetWeekStart(clock);
    const planned = await db.selectFrom("program_week").select("id").where("user_id", "=", user_id).where("week_start", "=", asDate(weekStart)).executeTakeFirst();
    if (!planned || (await isWeekGutted(db, user_id, weekStart, clock.date))) await enqueueForUser(boss, JOBS.weeklyPlan, user_id, weekStart);
  }
}
