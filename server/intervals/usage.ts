// Anggaran request per pengguna per hari lokal (NFR-API-01, arsitektur § 4.1).
import { sql } from "kysely";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import { nextLocalMidnight } from "../time";
import { IntervalsDeferredError } from "./errors";

/** Batas resmi intervals.icu per pengguna per hari (PRD C2); bukan angka T3. */
const DAILY_HARD_LIMIT = 100;

/** Naikkan api_usage SEBELUM request. Prioritas (aktivitas baru) boleh melewati batas lunak, tidak pernah batas resmi. */
export async function reserveRequest(userId: string, priority: boolean, now = new Date()): Promise<void> {
  const limit = priority ? DAILY_HARD_LIMIT : await getNumberConfig("intervals.daily_soft_limit");
  await withUser(userId, async (trx) => {
    const { date, timezone } = await readLocalClock(trx, now);
    const reserved = await trx
      .insertInto("api_usage")
      .values({ user_id: userId, date, count: 1 })
      .onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet({ count: sql`api_usage.count + 1` }).where("api_usage.count", "<", limit))
      .returning("count")
      .executeTakeFirst();
    if (!reserved) throw new IntervalsDeferredError(nextLocalMidnight(now, timezone), `anggaran harian ${limit} habis`);
  });
}

export async function isSoftLimitReached(userId: string, now = new Date()): Promise<boolean> {
  const limit = await getNumberConfig("intervals.daily_soft_limit");
  return withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    const usage = await trx.selectFrom("api_usage").select("count").where("date", "=", sql<Date>`${date}::date`).executeTakeFirst();
    return (usage?.count ?? 0) >= limit;
  });
}
