// Fakta satu ride dari DB → input kalimat insight dan prompt AI (arsitektur § 3.4). Dihitung ulang tiap dibaca, jadi label selalu yang terkini.
import type { Transaction } from "kysely";
import { isHrShown, isOffroadWrist, isWristSensor, readChart, toHrSummary, viewHrChart, viewRecording } from "../assessment";
import { getNumberConfig } from "../config";
import type { DB } from "../db/types";
import { asDate, dateText } from "../db/dates";
import { type Flag, type Label, rideLimits, type Rpe } from "../rules/compliance";
import type { HrQuality } from "../rules/hr-summary";
import type { DayPart, DayRide, InsightFacts, SimilarRide } from "../rules/insight";
import type { SessionKind } from "../rules/program";
import { localClock } from "../time";

const SIMILAR_DURATION = 0.25;
const TOP_ZONE = 5;
const DAY_MS = 86_400_000;
const PARTS: { until: number; part: DayPart }[] = [{ until: 10 * 60, part: "pagi" }, { until: 15 * 60, part: "siang" }, { until: 18 * 60, part: "sore" }];

const toMinutes = (seconds: number) => Math.round(seconds / 60);
const toKm = (meters: string | null) => (meters === null ? null : Math.round(Number(meters) / 100) / 10);
export const toKmh = (metersPerSecond: string) => Math.round(Number(metersPerSecond) * 36) / 10;
const toLoad = (load: string | null) => (load === null ? null : Math.round(Number(load)));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export type ZoneTime = { minutes: number; /** Bagian dari waktu yang detaknya terekam. */ pct: number; /** null = batasnya tidak tersimpan. `to` null = tanpa batas atas. */ bpm: { from: number | null; to: number | null } | null };

/** intervals.icu bisa punya 7 zona; PACEY memakai lima, jadi Zona 5 ke atas digabung. null = tidak ada yang terekam. */
export function toZoneTimes(zoneS: number[], limits: number[]): ZoneTime[] | null {
  const total = sum(zoneS);
  if (total === 0) return null;
  const seconds = zoneS.length < TOP_ZONE ? zoneS : [...zoneS.slice(0, TOP_ZONE - 1), sum(zoneS.slice(TOP_ZONE - 1))];
  return seconds.map((value, i) => ({
    minutes: toMinutes(value), pct: Math.round((value / total) * 100),
    // Detak di atas batas terakhir masuk zona tertinggi, jadi zona itu tidak punya batas atas.
    bpm: limits.length === zoneS.length ? { from: i === 0 ? null : (limits[i - 1] ?? 0) + 1, to: i === seconds.length - 1 ? null : limits[i] ?? null } : null,
  }));
}

const selectRide = (trx: Transaction<DB>) => trx.selectFrom("activity").where("is_cycling", "=", true)
  .select(["id", "intervals_id", "session_id", "start_at", dateText("date_local").as("date"), "moving_time_s", "elapsed_time_s", "distance_m", "avg_speed_ms", "load", "ride_kind", "hr_quality", "hr_summary", "rpe"]);
type RideRow = Awaited<ReturnType<ReturnType<typeof selectRide>["executeTakeFirstOrThrow"]>>;

function toDayRides(rows: RideRow[], current: RideRow, { zoneTarget, timezone, wrist }: { zoneTarget: number | null; timezone: string; wrist: boolean }): DayRide[] {
  return rows.map((row, i) => {
    const previous = rows[i - 1];
    const previousEnd = previous && previous.start_at.getTime() + (previous.elapsed_time_s ?? previous.moving_time_s) * 1000;
    const { minutes } = localClock(row.start_at, timezone);
    const zoneS = row.hr_quality === "ok" && !isOffroadWrist(row.ride_kind, wrist) ? toHrSummary(row.hr_summary)?.zoneS ?? [] : [];
    return {
      isThis: row.id === current.id, part: PARTS.find(({ until }) => minutes < until)?.part ?? "malam", minutes: toMinutes(row.moving_time_s),
      gapMin: previousEnd === undefined ? null : Math.max(0, Math.round((row.start_at.getTime() - previousEnd) / 60_000)),
      aboveZoneMin: zoneTarget === null || zoneS.length === 0 ? null : toMinutes(sum(zoneS.slice(zoneTarget))),
    };
  });
}

/** Ride terdekat sebelum hari itu: jenis sepeda sama dan durasinya ±25%. */
async function readSimilar(trx: Transaction<DB>, ride: RideRow): Promise<SimilarRide | null> {
  const row = await selectRide(trx).where("ride_kind", "=", ride.ride_kind).where("date_local", "<", asDate(ride.date))
    .where("moving_time_s", ">=", Math.round(ride.moving_time_s * (1 - SIMILAR_DURATION))).where("moving_time_s", "<=", Math.round(ride.moving_time_s * (1 + SIMILAR_DURATION)))
    .orderBy("start_at", "desc").limit(1).executeTakeFirst();
  return row ? { daysAgo: Math.round((Date.parse(ride.date) - Date.parse(row.date)) / DAY_MS), minutes: toMinutes(row.moving_time_s), km: toKm(row.distance_m), load: toLoad(row.load) } : null;
}

async function readSession(trx: Transaction<DB>, sessionId: string, riddenMin: number) {
  const row = await trx.selectFrom("session_assessment as a").innerJoin("session as s", "s.id", "a.session_id").where("a.session_id", "=", sessionId)
    .select(["a.label", "a.duration_ratio", "a.zone_ratio", "a.flags", "s.kind", "s.category", "s.duration_min", "s.zone_target"]).executeTakeFirst();
  if (!row) return null;
  const [durationOk, zoneOk] = await Promise.all([getNumberConfig("ins.duration_ok_ratio"), getNumberConfig("ins.zone_ok_ratio")]);
  const zoneRatio = row.zone_ratio === null ? null : Number(row.zone_ratio);
  return {
    flags: row.flags as Flag[],
    session: {
      label: row.label as Label, kind: row.kind as SessionKind, hard: row.category === "berat", planMin: row.duration_min, riddenMin, durationOk: Number(row.duration_ratio) >= durationOk,
      zonePct: zoneRatio === null ? null : Math.floor(zoneRatio * 100), zoneOk: zoneRatio === null ? null : zoneRatio >= zoneOk, zoneTarget: row.zone_target,
    },
  };
}

/** null = tidak ada, bukan milik pengguna, atau bukan sepeda. */
export async function readInsightFacts(trx: Transaction<DB>, activityId: string) {
  const ride = await selectRide(trx).where("id", "=", activityId).executeTakeFirst();
  if (!ride) return null;
  const { timezone } = await trx.selectFrom("athlete").select("timezone").executeTakeFirstOrThrow();
  const sameDay = await selectRide(trx).where("date_local", "=", asDate(ride.date)).orderBy("start_at").orderBy("id").execute();
  // Ride yang belum diproses belum ikut dinilai, jadi belum disebut.
  const counted = ride.session_id ? sameDay.filter((row) => row.session_id === ride.session_id) : sameDay;
  const assessed = ride.session_id ? await readSession(trx, ride.session_id, toMinutes(sum(counted.map((row) => row.moving_time_s)))) : null;
  const wrist = await isWristSensor(trx);
  const offroadWrist = isOffroadWrist(ride.ride_kind, wrist);
  const hrQuality = ride.hr_quality as HrQuality | null;
  const recording = await viewRecording(ride, wrist);
  const hr = viewHrChart(ride, wrist);
  // Rekaman rusak yang terekam kurang dari setengah menit tidak punya cerita zona.
  const zones = isHrShown(ride, wrist) && recording?.recordedMin !== 0 ? toZoneTimes(toHrSummary(ride.hr_summary)?.zoneS ?? [], readChart(ride.hr_summary)?.limits ?? []) : null;
  const facts: InsightFacts = {
    session: assessed?.session ?? null,
    flags: assessed?.flags ?? rideLimits({ hrQuality, offroadWrist }),
    ride: { minutes: toMinutes(ride.moving_time_s), km: toKm(ride.distance_m), load: toLoad(ride.load), zoneMin: zones && zones.map(({ minutes }) => minutes), recording, rpe: ride.rpe as Rpe | null },
    day: toDayRides(counted, ride, { zoneTarget: assessed?.session.zoneTarget ?? null, timezone, wrist }),
    similar: await readSimilar(trx, ride),
    overrodeAlert: (await trx.selectFrom("safety_alert").select("id").where("date", "=", asDate(ride.date)).where("overridden", "=", true).limit(1).executeTakeFirst()) !== undefined,
  };
  return { ride, facts, timezone, zones, hr: hr && recording?.isErratic ? { ...hr, maxBpm: null } : hr }; // detak tertinggi dari rekaman yang melonjak bisa jadi salah baca
}
