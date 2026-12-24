// Prakiraan untuk satu kelurahan: simpanan bersama lintas pengguna, tanpa data pribadi (arsitektur § 4.2; NFR-REL-03).
import type { Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import { getRlsDb, withUser } from "../db";
import type { DB } from "../db/types";
import { logger } from "../logger";
import { type AqiHour, findProblems, levelFor, readRideWeather, type Slot, type Thresholds, tipFor } from "../rules/weather";
import { atLocalTime, formatTimeOfDay, parseTimeOfDay } from "../time";
import { fetchAirQuality } from "./air-quality";
import { fetchForecast } from "./bmkg";

const HOUR_MS = 3_600_000;
const FORECAST_TTL_MS = 3 * HOUR_MS;
const AIR_TTL_MS = HOUR_MS;
/** Slot lama disimpan sampai sehari untuk heat index ride yang terlambat masuk (§ 3.3f). */
const KEEP_PAST_MS = 24 * HOUR_MS;
/** Sumber yang baru saja gagal tidak ditanya lagi, supaya layar tidak menunggu batas waktu berulang-ulang. */
const RETRY_AFTER_MS = 5 * 60_000;
const failedAt = new Map<string, number>();

/** Batas tunggu saat membuka layar (NFR-PRF-02) dan di worker. */
export const SCREEN_TIMEOUT_MS = 1_500;
const WORKER_TIMEOUT_MS = 10_000;

export type Forecast = { slots: Slot[]; hours: AqiHour[] };
export type ForecastOptions = { now?: Date; timeoutMs?: number; fetchFn?: typeof fetch };
type Source = { now: Date; timeoutMs: number; fetchFn: typeof fetch };

/** Gagal → null dan dicatat; tidak pernah melempar. */
async function tryFetch<T>(key: string, now: Date, load: () => Promise<T>): Promise<T | null> {
  if (now.getTime() - (failedAt.get(key) ?? -Infinity) < RETRY_AFTER_MS) return null;
  try {
    const value = await load();
    failedAt.delete(key);
    return value;
  } catch (err) {
    failedAt.set(key, now.getTime());
    logger.warn({ reason: err instanceof Error ? err.message : String(err), source: key.split(":")[0] }, "sumber cuaca gagal");
    return null;
  }
}

const isFresh = (fetchedAt: Date, ttlMs: number, now: Date) => now.getTime() - fetchedAt.getTime() < ttlMs;

async function loadSlots(adm4: string, source: Source): Promise<{ lat: number; lon: number; slots: Slot[] } | null> {
  const { now } = source;
  const row = await getRlsDb().selectFrom("weather_snapshot").select(["lat", "lon", "forecast", "fetched_at"]).where("adm4_code", "=", adm4).executeTakeFirst();
  const stored = (row?.forecast ?? []) as unknown as Slot[];
  if (row && isFresh(row.fetched_at, FORECAST_TTL_MS, now)) return { lat: Number(row.lat), lon: Number(row.lon), slots: stored };
  const fresh = await tryFetch(`bmkg:${adm4}`, now, () => fetchForecast(adm4, source));
  if (!fresh) return null;
  const known = new Set(fresh.slots.map(({ at }) => at));
  const kept = stored.filter(({ at }) => !known.has(at) && Date.parse(at) >= now.getTime() - KEEP_PAST_MS && Date.parse(at) <= now.getTime());
  const slots = [...kept, ...fresh.slots].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const values = { lat: fresh.lat, lon: fresh.lon, forecast: JSON.stringify(slots), fetched_at: now };
  await getRlsDb().insertInto("weather_snapshot").values({ adm4_code: adm4, ...values }).onConflict((oc) => oc.column("adm4_code").doUpdateSet(values)).execute();
  return { ...fresh, slots };
}

async function loadHours(lat: string, lon: string, source: Source): Promise<AqiHour[]> {
  const { now } = source;
  const key = `${lat},${lon}`;
  const row = await getRlsDb().selectFrom("aqi_snapshot").select(["hourly", "fetched_at"]).where("geo_key", "=", key).executeTakeFirst();
  if (row && isFresh(row.fetched_at, AIR_TTL_MS, now)) return row.hourly as unknown as AqiHour[];
  const hours = await tryFetch(`open-meteo:${key}`, now, () => fetchAirQuality(lat, lon, source));
  if (!hours) return [];
  const values = { hourly: JSON.stringify(hours), fetched_at: now };
  await getRlsDb().insertInto("aqi_snapshot").values({ geo_key: key, ...values }).onConflict((oc) => oc.column("geo_key").doUpdateSet(values)).execute();
  return hours;
}

/** null = BMKG tidak tersedia. AQI yang gagal tidak menahan prakiraan. */
export async function loadForecast(adm4: string, { now = new Date(), timeoutMs = WORKER_TIMEOUT_MS, fetchFn = fetch }: ForecastOptions = {}): Promise<Forecast | null> {
  const deadline = Date.now() + timeoutMs; // satu batas tunggu untuk kedua sumber
  const place = await loadSlots(adm4, { now, timeoutMs, fetchFn });
  return place && { slots: place.slots, hours: await loadHours(place.lat.toFixed(2), place.lon.toFixed(2), { now, timeoutMs: Math.max(1, deadline - Date.now()), fetchFn }) };
}

/** "tanpa_kelurahan" = pengguna belum mengisinya. Dipanggil di luar transaksi: jaringan tidak boleh menahan kunci baris. */
export async function loadUserForecast(userId: string, options: ForecastOptions = {}): Promise<Forecast | "tanpa_kelurahan" | null> {
  const profile = await withUser(userId, (trx) => trx.selectFrom("profile").select("adm4_code").executeTakeFirst());
  return profile?.adm4_code ? loadForecast(profile.adm4_code, options) : "tanpa_kelurahan";
}

const thresholdsSchema = z.object({ hot_c: z.number(), danger_c: z.number(), aqi_reduce: z.number(), aqi_stop: z.number() });
export async function loadThresholds(): Promise<Thresholds> {
  const { hot_c, danger_c, aqi_reduce, aqi_stop } = thresholdsSchema.parse(await getConfig("wea.thresholds"));
  return { hotC: hot_c, dangerC: danger_c, aqiReduce: aqi_reduce, aqiStop: aqi_stop };
}

/** Jam gowes sesi itu: jam dari usulan cuaca, jam di profil, atau jam bawaan. */
export async function readRideStart(trx: Transaction<DB>, sessionRideTime: string | null): Promise<number> {
  const profile = await trx.selectFrom("profile").select("ride_time").executeTakeFirst();
  return parseTimeOfDay(sessionRideTime ?? profile?.ride_time ?? String(await getConfig("ntf.default_ride_time")));
}

type RidePlan = { date: string; startMin: number; durationMin: number; timezone: string };
export const weatherAt = (forecast: Forecast, { date, startMin, durationMin, timezone }: RidePlan) =>
  readRideWeather(forecast.slots, forecast.hours, atLocalTime(date, startMin, timezone).getTime(), durationMin);

/** Cuaca siap tampil (FR-WEA-01/02). `level` null = jam mulainya sudah lewat, jadi tidak ada yang perlu diputuskan; `tip` ikut hilang setelah sesinya mestinya selesai. */
export async function viewWeather(forecast: Forecast | "tanpa_kelurahan" | null, ride: RidePlan, now: Date) {
  const rideTime = formatTimeOfDay(ride.startMin);
  if (forecast === "tanpa_kelurahan") return { available: false as const, rideTime, missing: "kelurahan" as const };
  const weather = forecast && weatherAt(forecast, ride);
  if (!weather) return { available: false as const, rideTime, missing: "prakiraan" as const };
  const { tempC, heatIndexC, windKmh, desc, aqi } = weather;
  const problems = findProblems(weather, await loadThresholds());
  const isPast = atLocalTime(ride.date, ride.startMin, ride.timezone) < now;
  const isOver = atLocalTime(ride.date, ride.startMin + ride.durationMin, ride.timezone) < now;
  return { available: true as const, rideTime, tempC, heatIndexC, windKmh, desc, aqi, level: isPast ? null : levelFor(problems), tip: isOver ? null : tipFor(problems, desc) };
}
export type WeatherView = Awaited<ReturnType<typeof viewWeather>>;
