// Aktivitas dari intervals.icu → tabel activity (arsitektur § 2.2 tahap ambil & simpan).
import { sql } from "kysely";
import { assessDay, findRideSession, linkRide } from "../assessment";
import { getNumberConfig } from "../config";
import { easeNextHardSession } from "../daily/missed";
import { lockAthlete, withUser } from "../db";
import type { IntervalsActivity, IntervalsClient } from "../intervals/client";
import { withConnection } from "../intervals/connection";
import { readZones } from "../program/session-view";
import { readLocalClock } from "../db/local-clock";
import { proposeFuelLevel } from "../session/fueling-card";
import { proposeZoneCard } from "../session/zone-card";
import { nearestHeatIndex } from "../rules/weather";
import { loadUserForecast } from "../weather";
import type { HrThresholds } from "../rules/hr-summary";
import { type ShiftThresholds, summarizeRide } from "../rules/pause-shift";
import type { HrPeak } from "../rules/zones";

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

const toMovingS = (activity: IntervalsActivity) => Math.round(activity.moving_time ?? 0);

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
    moving_time_s: toMovingS(activity),
    elapsed_time_s: activity.elapsed_time == null ? null : Math.round(activity.elapsed_time),
    distance_m: activity.distance ?? null,
    elevation_m: activity.total_elevation_gain ?? null,
    load: activity.icu_training_load ?? null,
    avg_speed_ms: activity.average_speed ?? null,
    ...(rideKind === null && { hr_quality: null, hr_summary: null }),
  };
}

/** Waktu gerak dibandingkan dengan angka asli intervals.icu, bukan hasil koreksinya (EC-DAT-10). */
const IS_MOVED = sql`(activity.type, activity.date_local, coalesce(activity.source_moving_time_s, activity.moving_time_s)) is distinct from (excluded.type, excluded.date_local, excluded.moving_time_s)`;
/** Ride yang berubah ditandai belum diproses dan koreksinya dibuang; yang tetap tidak disentuh. */
const UNLESS_MOVED = {
  processed_at: sql<Date | null>`case when ${IS_MOVED} then null else activity.processed_at end`,
  moving_time_s: sql<number>`case when ${IS_MOVED} then excluded.moving_time_s else activity.moving_time_s end`,
  source_moving_time_s: sql<number | null>`case when ${IS_MOVED} then null else activity.source_moving_time_s end`,
};

/** Simpan atau perbarui data dari intervals.icu; rasa ride tidak disentuh, ringkasan HR hanya dikosongkan bila bukan sepeda. Jenis, tanggal, atau waktu gerak yang berubah menandai ride belum diproses; id-nya dikembalikan supaya dipasangkan ulang ke sesinya. Dedup per id (EC-DAT-04). */
export async function saveActivities(userId: string, activities: IntervalsActivity[]): Promise<string[]> {
  return withUser(userId, async (trx) => {
    const processed = await trx.selectFrom("activity").select("intervals_id").where("processed_at", "is not", null).execute();
    const wasProcessed = new Set(processed.map((row) => row.intervals_id));
    const moved: string[] = [];
    for (const activity of activities) {
      const { user_id, intervals_id, ...data } = toRow(userId, activity);
      const saved = await trx.insertInto("activity").values({ user_id, intervals_id, ...data }).onConflict((oc) => oc.columns(["user_id", "intervals_id"]).doUpdateSet({ ...data, ...UNLESS_MOVED })).returning("processed_at").executeTakeFirstOrThrow();
      if (saved.processed_at === null && wasProcessed.has(intervals_id)) moved.push(intervals_id);
    }
    return moved;
  });
}

/** Dari daftar id, mana yang belum tersimpan. */
export async function findUnstored(userId: string, intervalsIds: string[]): Promise<string[]> {
  if (intervalsIds.length === 0) return [];
  const rows = await withUser(userId, (trx) => trx.selectFrom("activity").select("intervals_id").where("intervals_id", "in", intervalsIds).execute());
  const found = new Set(rows.map((row) => row.intervals_id));
  return intervalsIds.filter((id) => !found.has(id));
}

/** Sudah diproses, dan intervals.icu tidak menghitung ulang setelahnya (mis. zona HR diubah). */
function isUpToDate(processedAt: Date | null | undefined, analyzed: string | null | undefined): boolean {
  return processedAt != null && !(analyzed && new Date(analyzed) > processedAt);
}

/** Id yang belum diproses atau dihitung ulang intervals.icu sejak terakhir diproses. */
export async function findOutdated(userId: string, activities: IntervalsActivity[]): Promise<string[]> {
  if (activities.length === 0) return [];
  const rows = await withUser(userId, (trx) => trx.selectFrom("activity").select(["intervals_id", "processed_at"]).where("intervals_id", "in", activities.map((a) => a.id)).execute());
  const processedAt = new Map(rows.map((row) => [row.intervals_id, row.processed_at]));
  return activities.filter((a) => !isUpToDate(processedAt.get(a.id), a.analyzed)).map((a) => a.id);
}

/** Id tersimpan sejak `oldest` yang tidak ada di daftar intervals.icu: mungkin dihapus di sana. Tertua dulu, sebelum keluar dari jendela. */
export async function findUnlisted(userId: string, oldest: string, listedIds: string[]): Promise<string[]> {
  const rows = await withUser(userId, (trx) => trx.selectFrom("activity").select("intervals_id").where("date_local", ">=", sql<Date>`${oldest}::date`).orderBy("date_local").execute());
  const listed = new Set(listedIds);
  return rows.map((row) => row.intervals_id).filter((id) => !listed.has(id));
}

/** Ride tersimpan yang tanggalnya sebelum `date`. */
export async function isStoredBefore(userId: string, intervalsId: string, date: string): Promise<boolean> {
  const row = await withUser(userId, (trx) => trx.selectFrom("activity").select("id").where("intervals_id", "=", intervalsId).where("date_local", "<", sql<Date>`${date}::date`).executeTakeFirst());
  return row !== undefined;
}

/** Ride di daftar yang belum punya bahan grafik detak, terbaru dulu: ride sebelum akun terhubung, atau diproses sebelum grafiknya ada. */
export async function findChartless(userId: string, listedIds: string[], limit: number): Promise<string[]> {
  if (listedIds.length === 0) return [];
  const rows = await withUser(userId, (trx) => trx.selectFrom("activity").select("intervals_id").where("is_cycling", "=", true).where("intervals_id", "in", listedIds)
    .where(sql<boolean>`(hr_summary is null or (hr_quality in ('ok', 'rusak') and not hr_summary ? 'chart'))`).orderBy("start_at", "desc").limit(limit).execute());
  return rows.map((row) => row.intervals_id);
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

async function loadShiftThresholds(): Promise<ShiftThresholds> {
  const [minRatio, diffMaxRatio, timeErrorMax] = await Promise.all([getNumberConfig("hr.shift_min_ratio"), getNumberConfig("hr.shift_diff_max_ratio"), getNumberConfig("hr.shift_time_error_max")]);
  return { minRatio, diffMaxRatio, timeErrorMax };
}

/** Ride dihapus di intervals.icu: sesi harinya dinilai ulang dari ride yang tersisa. */
async function removeActivity(userId: string, intervalsId: string): Promise<void> {
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const removed = await trx.deleteFrom("activity").where("intervals_id", "=", intervalsId).returning("session_id").executeTakeFirst();
    if (removed?.session_id) await assessDay(trx, userId, removed.session_id);
  });
}

/** Batas zona dan zona target sesi di tanggal ride itu; zona dari profil hanya dipakai bila ride dan koneksi tidak punya. */
async function readHrContext(userId: string, activity: IntervalsActivity, now: Date) {
  return withUser(userId, async (trx) => {
    const stored = await trx.selectFrom("activity").select("session_id").where("intervals_id", "=", activity.id).executeTakeFirst();
    const date = activity.start_date_local.slice(0, 10);
    const session = await findRideSession(trx, { date, sessionId: stored?.session_id ?? null, isCycling: true }, now);
    return { limits: activity.icu_hr_zones?.length ? activity.icu_hr_zones : (await readZones(trx, date)).limits, targetZone: session?.zone_target ?? null };
  });
}

/** Ambil stream lalu ringkas; stream mentahnya tidak disimpan. */
async function readHr(client: IntervalsClient, userId: string, activity: IntervalsActivity, now: Date) {
  const streams = await client.getStreams(activity.id);
  const movingS = toMovingS(activity);
  const { correctedMovingS, ...hr } = summarizeRide(
    { time: streams.time, heartrate: streams.heartrate, velocity: streams.velocity_smooth }, { movingS, distanceM: activity.distance ?? null, avgSpeedMs: activity.average_speed ?? null },
    await readHrContext(userId, activity, now), await loadHrThresholds(), await loadShiftThresholds(),
  );
  return { ...hr, movingTime: correctedMovingS === null ? { moving_time_s: movingS, source_moving_time_s: null } : { moving_time_s: correctedMovingS, source_moving_time_s: movingS } };
}

/** Job activity.chart: lengkapi grafik detak ride lama. Label, zona, dan jadwal yang sudah dihitung tidak disentuh, dan tidak memakai jatah prioritas. Batas zonanya yang berlaku sekarang, jadi bisa berbeda dari menit per zona yang dihitung dulu. */
export async function addHrChart(userId: string, intervalsId: string, now = new Date()): Promise<void> {
  await withConnection(userId, {}, async ({ client }) => {
    const activity = await client.getActivity(intervalsId);
    if (!activity || activity === "terhapus" || !RIDE_KINDS[activity.type]) return; // yang terhapus diurus rekonsiliasi
    const { quality, summary, chart, movingTime } = await readHr(client, userId, activity, now);
    await withUser(userId, (trx) => trx.updateTable("activity").set({
      hr_quality: sql`case when hr_summary is null then ${quality} else hr_quality end`,
      moving_time_s: sql`case when hr_summary is null then ${movingTime.moving_time_s}::int else moving_time_s end`,
      source_moving_time_s: sql`case when hr_summary is null then ${movingTime.source_moving_time_s}::int else source_moving_time_s end`,
      hr_summary: sql`coalesce(hr_summary, ${JSON.stringify(summary)}::jsonb) || ${JSON.stringify({ chart })}::jsonb`,
    }).where("intervals_id", "=", intervalsId).where("is_cycling", "=", true)
      .where(sql<boolean>`(hr_summary is null or not hr_summary ? 'chart')`).execute()); // activity.process bisa selesai lebih dulu dengan data yang lebih baru
  });
}

/**
 * Job activity.process: ambil detail + stream, simpan ringkasan HR, pasangkan ke sesi dan nilai, buang stream mentah.
 * Stream hanya diambil bila belum diproses atau sudah dihitung ulang; 404 = dihapus di intervals.icu, jadi dihapus di sini juga.
 */
export async function processActivity(userId: string, intervalsId: string, now = new Date()): Promise<void> {
  const startedAt = new Date(); // sebelum mengambil data: hitung ulang yang terjadi selama proses tetap terdeteksi
  await withConnection(userId, { priority: true }, async ({ client }) => {
    const activity = await client.getActivity(intervalsId);
    if (activity === "terhapus") {
      await removeActivity(userId, intervalsId);
      return;
    }
    if (!activity) return; // Strava (BR-DAT-02)
    await saveActivities(userId, [activity]);
    if ((await findOutdated(userId, [activity])).length === 0) return;

    let hr = {};
    let peak: Pick<HrPeak, "maxBpm" | "quality"> | null = null;
    if (RIDE_KINDS[activity.type]) {
      const { quality, summary, maxBpm, chart, movingTime } = await readHr(client, userId, activity, now);
      hr = { ...movingTime, hr_quality: quality, hr_summary: JSON.stringify({ ...summary, chart }) };
      peak = { maxBpm, quality };
    }
    const forecast = RIDE_KINDS[activity.type] ? await loadUserForecast(userId, { now }) : null;
    const heatIndex = forecast && forecast !== "tanpa_kelurahan" ? nearestHeatIndex(forecast.slots, new Date(activity.start_date)) : null;
    if (heatIndex !== null) hr = { ...hr, heat_index_c: heatIndex.toFixed(1) }; // di luar ±3 jam: nilai lama dibiarkan
    await withUser(userId, async (trx) => {
      await lockAthlete(trx); // dua ride di hari yang sama tidak dinilai bersamaan
      const { id } = await trx.updateTable("activity").set({ ...hr, processed_at: startedAt }).where("intervals_id", "=", intervalsId).returning("id").executeTakeFirstOrThrow();
      await linkRide(trx, userId, id, now);
      await easeNextHardSession(trx, userId, id, (await readLocalClock(trx, now)).date, now);
      await proposeFuelLevel(trx, userId, now);
      if (peak) await proposeZoneCard(trx, userId, { ...peak, rideKind: RIDE_KINDS[activity.type] ?? null, date: activity.start_date_local.slice(0, 10) }, now);
    });
  });
}
