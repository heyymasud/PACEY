import { sql } from "kysely";
import type { PgBoss } from "pg-boss";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { NotConnectedError } from "../intervals/errors";
import { isSoftLimitReached } from "../intervals/usage";
import { enqueueForUser, JOBS } from "../jobs";

export type ManualSyncResult = { queued: true } | { queued: false; code: "SYNC_COOLDOWN"; retryAfterS: number } | { queued: false; code: "SYNC_DAILY_LIMIT" };

/** Sinkronkan sekarang (FR-DAT-10): jeda minimal antar tekan, tunduk batas lunak harian. */
export async function requestManualSync(boss: PgBoss, userId: string, now = new Date()): Promise<ManualSyncResult> {
  const intervalS = await getNumberConfig("sync.manual_min_interval_s");
  const connection = await withUser(userId, (trx) => trx.selectFrom("connection").select("status").executeTakeFirst());
  if (connection?.status !== "terhubung") throw new NotConnectedError();
  if (await isSoftLimitReached(userId, now)) return { queued: false, code: "SYNC_DAILY_LIMIT" };

  const threshold = new Date(now.getTime() - intervalS * 1000);
  const waitS = await withUser(userId, async (trx) => {
    // Satu UPDATE bersyarat: dua tekan bersamaan tidak bisa sama-sama lolos.
    const claimed = await trx.updateTable("connection").set({ last_manual_sync_at: now })
      .where((eb) => eb.or([eb("last_manual_sync_at", "is", null), eb("last_manual_sync_at", "<=", threshold)])).returning("user_id").executeTakeFirst();
    if (claimed) return 0;
    const { last } = await trx.selectFrom("connection").select(sql<Date>`last_manual_sync_at`.as("last")).executeTakeFirstOrThrow();
    return Math.max(1, Math.ceil((last.getTime() - threshold.getTime()) / 1000));
  });
  if (waitS > 0) return { queued: false, code: "SYNC_COOLDOWN", retryAfterS: waitS };

  const slot = `manual:${now.toISOString()}`;
  await enqueueForUser(boss, JOBS.poll, userId, slot, {}, { retryLimit: 0 });
  await enqueueForUser(boss, JOBS.wellness, userId, slot, { reason: "langsung" });
  return { queued: true };
}
