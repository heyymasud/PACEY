// Wellness harian + zona HR dari intervals.icu (FR-DAT-02, FR-DAT-04, BR-DAT-04: angka dipakai apa adanya).
import { sql } from "kysely";
import type { PgBoss } from "pg-boss";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { IntervalsWellness } from "../intervals/client";
import { type ConnectedClient, withConnection } from "../intervals/connection";
import { IntervalsAuthError } from "../intervals/errors";
import { enqueueForUser, JOBS } from "../jobs";
import { logger } from "../logger";
import { addDays } from "../time";

const OPEN_REFRESH_MS = 30 * 60_000; // FR-DAT-02: saat app dibuka maks 1×/30 menit
const BACKFILL_DAYS = 7; // tidur yang terlambat sinkron dan CTL/ATL setelah ride ikut terisi; tetap 1 request

/** Check-in pagi (`feeling`) milik pengguna dan tidak ditimpa. */
export async function saveWellness(userId: string, days: IntervalsWellness[]): Promise<void> {
  await withUser(userId, async (trx) => {
    for (const day of days) {
      const data = {
        sleep_s: day.sleepSecs ?? null,
        resting_hr: day.restingHR ?? null,
        weight_kg: day.weight ?? null,
        ctl: day.ctl ?? null,
        atl: day.atl ?? null,
        fetched_at: new Date(),
      };
      await trx.insertInto("wellness").values({ user_id: userId, date: day.id, ...data }).onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet(data)).execute();
    }
  });
}

/** 403 di sini = izin pengaturan tidak ada, bukan token dicabut: zona lama dipakai, koneksi tidak diputus. */
export async function refreshHrZones(userId: string, { client, athleteId }: ConnectedClient): Promise<void> {
  const settings = await client.getRideHrZones(athleteId).catch((err: unknown) => {
    if (!(err instanceof IntervalsAuthError && err.status === 403)) throw err;
    logger.warn({ userId }, "zona HR tidak boleh dibaca, dilewati");
    return null;
  });
  if (!settings) return;
  const { zones, maxHr } = settings;
  await withUser(userId, (trx) => trx.updateTable("connection").set({ hr_zones: zones, max_hr: maxHr }).execute());
}

async function readToday(userId: string, now: Date) {
  return withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    const row = await trx.selectFrom("wellness").select(["sleep_s", "resting_hr", "fetched_at"]).where("date", "=", sql<Date>`${date}::date`).executeTakeFirst();
    return { date, row };
  });
}

/** `pagi` = jam gowes −60 menit (sekalian zona); `ulang` = +2 jam, hanya bila tidur/HR istirahat belum masuk; `langsung` = app dibuka / Sync sekarang. */
export type WellnessReason = "pagi" | "ulang" | "langsung";

export async function fetchWellness(userId: string, reason: WellnessReason, now = new Date()): Promise<void> {
  const { date, row } = await readToday(userId, now);
  if (reason === "ulang" && row?.sleep_s != null && row.resting_hr != null) return;
  await withConnection(userId, {}, async (connected) => {
    await saveWellness(userId, await connected.client.listWellness(connected.athleteId, addDays(date, -BACKFILL_DAYS), date));
    // Hari tanpa data tetap dicatat sudah dicek, agar jeda 30 menit saat app dibuka berlaku.
    await withUser(userId, (trx) =>
      trx.insertInto("wellness").values({ user_id: userId, date, fetched_at: now }).onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet({ fetched_at: now })).execute(),
    );
    if (reason === "pagi") await refreshHrZones(userId, connected);
  });
}

/** Dipanggil saat app dibuka (GET /api/today, S3-04). */
export async function refreshWellnessOnOpen(boss: PgBoss, userId: string, now = new Date()): Promise<boolean> {
  const { date, row } = await readToday(userId, now);
  if (row?.fetched_at && now.getTime() - row.fetched_at.getTime() < OPEN_REFRESH_MS) return false;
  return (await enqueueForUser(boss, JOBS.wellness, userId, `${date}:langsung`, { reason: "langsung" })) !== null;
}
