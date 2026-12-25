// Kuota chat harian (FR-CHT-06, BR-CHT-03, AC-CHT-04). Yang dihitung pesan biasa yang tersimpan: gejala darurat dan pesan yang gagal dijawab tidak memakannya.
import type { Transaction } from "kysely";
import { getNumberConfig } from "../config";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { atLocalTime, nextLocalMidnight } from "../time";

export type Quota = { limit: number; remaining: number; resetAt: Date };

export class QuotaExceededError extends Error {}

export async function readQuota(trx: Transaction<DB>, now: Date): Promise<Quota> {
  const limit = await getNumberConfig("cht.daily_quota");
  const { date, timezone } = await readLocalClock(trx, now);
  const { used } = await trx.selectFrom("chat_message").select((eb) => eb.fn.countAll<string>().as("used")).where("role", "=", "user").where("kind", "=", "biasa")
    .where("created_at", ">=", atLocalTime(date, 0, timezone)).executeTakeFirstOrThrow();
  return { limit, remaining: Math.max(0, limit - Number(used)), resetAt: nextLocalMidnight(now, timezone) };
}
