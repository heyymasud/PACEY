// Aktivitas dari intervals.icu → tabel activity (arsitektur § 2.2 tahap ambil & simpan).
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import type { IntervalsActivity } from "../intervals/client";
import { withConnection } from "../intervals/connection";
import { type HrThresholds, summarizeHr } from "../rules/hr-summary";

/** Tipe sepeda intervals.icu (V-03) → ride_kind. Tipe lain = bukan sepeda (EC-DAT-02). */
const RIDE_KINDS: Record<string, "road" | "mtb" | "gravel" | "lainnya"> = {
  Ride: "road",
  TrackRide: "road",
  MountainBikeRide: "mtb",
  EMountainBikeRide: "mtb",
  GravelRide: "gravel",
  Cyclocross: "gravel",
  VirtualRide: "lainnya",
  EBikeRide: "lainnya",
};

function toRow(userId: string, activity: IntervalsActivity) {
  const rideKind = RIDE_KINDS[activity.type] ?? null;
  return {
    user_id: userId,
    intervals_id: activity.id,
    source: activity.source ?? null,
    device_name: activity.device_name ?? null,
    start_at: activity.start_date,
    date_local: activity.start_date_local.slice(0, 10),
    type: activity.type,
    is_cycling: rideKind !== null,
    ride_kind: rideKind,
    moving_time_s: Math.round(activity.moving_time ?? 0),
    distance_m: activity.distance ?? null,
    elevation_m: activity.total_elevation_gain ?? null,
    load: activity.icu_training_load ?? null,
    avg_speed_ms: activity.average_speed ?? null,
  };
}

/** Simpan atau perbarui data dari intervals.icu; ringkasan HR dan rasa ride yang sudah ada tidak disentuh. Dedup per id (EC-DAT-04). */
export async function saveActivities(userId: string, activities: IntervalsActivity[]): Promise<void> {
  await withUser(userId, async (trx) => {
    for (const activity of activities) {
      const { user_id, intervals_id, ...data } = toRow(userId, activity);
      await trx.insertInto("activity").values({ user_id, intervals_id, ...data }).onConflict((oc) => oc.columns(["user_id", "intervals_id"]).doUpdateSet(data)).execute();
    }
  });
}

/** Dari daftar id, mana yang belum tersimpan (`stored`) atau belum selesai diproses (`processed`). */
export async function findMissing(userId: string, intervalsIds: string[], known: "stored" | "processed"): Promise<string[]> {
  if (intervalsIds.length === 0) return [];
  const rows = await withUser(userId, (trx) =>
    trx.selectFrom("activity").select("intervals_id").where("intervals_id", "in", intervalsIds)
      .$if(known === "processed", (query) => query.where("processed_at", "is not", null)).execute(),
  );
  const found = new Set(rows.map((row) => row.intervals_id));
  return intervalsIds.filter((id) => !found.has(id));
}

async function loadHrThresholds(): Promise<HrThresholds> {
  const [movingSpeedMinMs, dropoutRatioMax, jumpBpmPerS, jumpCountMax, maxSampleGapS] = await Promise.all([
    getNumberConfig("hr.moving_speed_min_ms"),
    getNumberConfig("hr.dropout_ratio_max"),
    getNumberConfig("hr.jump_bpm_per_s"),
    getNumberConfig("hr.jump_count_max"),
    getNumberConfig("hr.max_sample_gap_s"),
  ]);
  return { movingSpeedMinMs, dropoutRatioMax, jumpBpmPerS, jumpCountMax, maxSampleGapS };
}

/** Job activity.process: ambil detail + stream, simpan ringkasan HR, buang stream mentah. Aktivitas yang sudah diproses diabaikan. */
export async function processActivity(userId: string, intervalsId: string): Promise<void> {
  if ((await findMissing(userId, [intervalsId], "processed")).length === 0) return;
  await withConnection(userId, { priority: true }, async ({ client, hrZones }) => {
    const activity = await client.getActivity(intervalsId);
    if (!activity) return; // Strava (BR-DAT-02)
    await saveActivities(userId, [activity]);

    let hr = {};
    if (RIDE_KINDS[activity.type]) {
      const streams = await client.getStreams(intervalsId);
      const { quality, summary } = summarizeHr(
        { time: streams.time, heartrate: streams.heartrate, velocity: streams.velocity_smooth },
        activity.icu_hr_zones ?? hrZones,
        null, // zona target datang dari sesi program (S5-02)
        await loadHrThresholds(),
      );
      hr = { hr_quality: quality, hr_summary: JSON.stringify(summary) };
    }
    await withUser(userId, (trx) => trx.updateTable("activity").set({ ...hr, processed_at: new Date() }).where("intervals_id", "=", intervalsId).execute());
  });
}
