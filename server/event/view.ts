// Isi halaman event (FR-EVT-02…08; arsitektur § 3.3i, § 8.7). Bagiannya berubah menurut waktu: kesiapan → rencana hari H (H-3) → hasil.
import type { Transaction } from "kysely";
import { isOffroadWrist, isWristSensor } from "../assessment";
import { getNumberConfig } from "../config";
import { loadEventConfig } from "../config/event";
import { loadProgramConfig } from "../config/program";
import { loadProgressConfig } from "../config/progress";
import { withUser } from "../db";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readSessionFueling } from "../fueling";
import { readMedical } from "../fueling/medical";
import { readZones } from "../program/session-view";
import { readUsualKmh } from "../progress/speed";
import { assessReadiness, estimateEvent, type EventConfig, listRoad, taperDaysFor } from "../rules/event";
import { isRacePlanReady, planCarbLoad, planPacing, reviewPacing } from "../rules/race-plan";
import { readAlert } from "../safety";
import { SessionNotFoundError } from "../session/errors";
import { readFuelLevel } from "../session/fueling-card";
import { addDays } from "../time";
import { type ForecastOptions, loadUserForecast, readRideStart, SCREEN_TIMEOUT_MS, viewWeather } from "../weather";
import { readCtl } from "./fitness";
import { type EventRow, readEventsBetween, selectEvents, toEvent } from "./read";

const DAY_MS = 86_400_000;
/** Event latihan tampil di Hari ini sejak sedekat ini; event utama selalu. */
const CARD_DAYS = 60;
const MAX_CHAT_EVENTS = 3;

const daysBetween = (from: string, until: string) => Math.round((Date.parse(until) - Date.parse(from)) / DAY_MS);
const toSummary = ({ id, name, date, kind, distanceKm, elevationM, isMain }: EventRow, today: string) => ({ id, name, date, kind, distanceKm, elevationM, isMain, daysUntil: daysBetween(today, date) });

export async function listEvents(userId: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const { date: today } = await readLocalClock(trx, now);
    return { today, events: (await selectEvents(trx).execute()).map((row) => toSummary(toEvent(row), today)) };
  });
}

/** Kartu di Hari ini: event hari ini, lalu yang terdekat. */
export async function readEventCard(trx: Transaction<DB>, today: string) {
  const row = await selectEvents(trx).where("date", ">=", asDate(today)).where((eb) => eb.or([eb("is_main", "=", true), eb("date", "<=", asDate(addDays(today, CARD_DAYS)))])).limit(1).executeTakeFirst();
  if (!row) return null;
  const event = toSummary(toEvent(row), today);
  return { ...event, isPlanReady: isRacePlanReady(event.daysUntil) };
}

/** Event minggu ini untuk daftar rencana mingguan. */
export const readWeekEvents = async (trx: Transaction<DB>, weekStart: string) => (await readEventsBetween(trx, weekStart, addDays(weekStart, 6))).map(({ id, name, date }) => ({ id, name, date }));

/** Untuk Coach: tanpa nama event, karena bisa memuat nama orang atau tempat (NFR-PRV-02). */
export async function readChatEvents(trx: Transaction<DB>, today: string) {
  const config = await loadEventConfig();
  const { rampCtlMaxPerWeek, loadPerHour } = await loadProgramConfig();
  const facts = { ctl: await readCtl(trx, today), usualKmh: await readUsualKmh(trx, today), rampCtlMaxPerWeek, loadPerHour, config };
  const rows = await selectEvents(trx).where("date", ">=", asDate(today)).limit(MAX_CHAT_EVENTS).execute();
  return rows.map(toEvent).map((event) => {
    const { daysUntil } = toSummary(event, today);
    return { tanggal: event.date, hari_lagi: daysUntil, jenis: event.kind, jarak_km: event.distanceKm, elevasi_m: event.elevationM, peran: event.isMain ? "event utama" : "event latihan", waktu_persiapan: assessReadiness(event, { ...facts, daysUntil }).status };
  });
}

type Estimate = ReturnType<typeof estimateEvent>;

async function readRoad(trx: Transaction<DB>, event: EventRow, { today, ctl, config, foundationWeeks }: { today: string; ctl: number | null; config: EventConfig; foundationWeeks: number }) {
  const { count } = await trx.selectFrom("program_week").select((eb) => eb.fn.countAll<string>().as("count")).where("phase", "=", "fondasi").executeTakeFirstOrThrow();
  const stages = listRoad(taperDaysFor(ctl, config.taperDaysByCtl), config.peakWeeks).map(({ stage, from }) => ({ stage, date: addDays(event.date, from) }));
  // Puncak menunggu fondasi selesai (BR-PRG-11).
  const hasPeak = (date: string) => Number(count) + Math.floor(Math.max(0, daysBetween(today, date)) / 7) >= foundationWeeks;
  const road = stages.filter(({ stage, date }) => stage !== "puncak" || hasPeak(date));
  return road.every(({ date }) => date > today) ? [{ stage: "latihan" as const, date: today }, ...road] : road;
}

type PlanFacts = { event: EventRow; estimate: Estimate; config: EventConfig; today: string; timezone: string; now: Date; forecast: Awaited<ReturnType<typeof loadUserForecast>> };

async function readRacePlan(trx: Transaction<DB>, { event, estimate, config, today, timezone, now, forecast }: PlanFacts) {
  const { limits, estimated } = await readZones(trx, today);
  const startMin = await readRideStart(trx, null);
  const weather = await viewWeather(forecast, { date: event.date, startMin, durationMin: estimate.minutes, timezone }, now);
  const profile = await trx.selectFrom("profile").select("weight_kg").executeTakeFirst();
  const medical = await readMedical(trx);
  return {
    pacing: planPacing(event, { safeFinish: event.safeFinish, zoneLimits: limits, share: config.pacingShare }), hrEstimated: estimated,
    fueling: await readSessionFueling(trx, { kind: "event", durationMin: estimate.minutes, startMin, heatIndexC: weather.available ? weather.heatIndexC : null, speedKmh: (event.distanceKm * 60) / estimate.minutes }),
    carbLoad: planCarbLoad({ level: await readFuelLevel(trx), minutes: estimate.minutes, weightKg: profile?.weight_kg ? Number(profile.weight_kg) : null, medical }, config.carbLoad),
    weather,
  };
}

/** Ride terjauh di tanggal event (FR-EVT-06). */
async function readResult(trx: Transaction<DB>, event: EventRow) {
  const ride = await trx.selectFrom("activity").select(["id", "moving_time_s", "distance_m", "hr_quality", "hr_summary", "ride_kind"]).where("is_cycling", "=", true).where("date_local", "=", asDate(event.date)).orderBy("distance_m", (order) => order.desc().nullsLast()).limit(1).executeTakeFirst();
  if (!ride) return null;
  const km = Number(ride.distance_m ?? 0) / 1000;
  const { badge } = await loadProgressConfig();
  const isReadable = ride.hr_quality === "ok" && !isOffroadWrist(ride.ride_kind, await isWristSensor(trx));
  const zoneS = isReadable ? ((ride.hr_summary as { zoneS?: number[] } | null)?.zoneS ?? []) : [];
  return { rideId: ride.id, minutes: Math.round(ride.moving_time_s / 60), km: Math.round(km * 10) / 10, isFinished: km >= event.distanceKm * badge.event_ratio, pacing: reviewPacing(zoneS, await getNumberConfig("ins.spike_total_max_ratio")) };
}

export async function loadEvent(userId: string, id: string, now = new Date(), options: ForecastOptions = {}) {
  const config = await loadEventConfig();
  const { rampCtlMaxPerWeek, foundationWeeks, loadPerHour } = await loadProgramConfig();
  // Jaringan tidak boleh menahan transaksi, dan prakiraan hanya dipakai di hari-hari terakhir.
  const { event, today, timezone } = await withUser(userId, async (trx) => {
    const row = await selectEvents(trx).where("id", "=", id).executeTakeFirst();
    if (!row) throw new SessionNotFoundError();
    const clock = await readLocalClock(trx, now);
    return { event: toEvent(row), today: clock.date, timezone: clock.timezone };
  });
  const daysUntil = daysBetween(today, event.date);
  const hasPlan = isRacePlanReady(daysUntil);
  const forecast = hasPlan ? await loadUserForecast(userId, { timeoutMs: SCREEN_TIMEOUT_MS, ...options, now }) : null;
  return withUser(userId, async (trx) => {
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    const usualKmh = await readUsualKmh(trx, today);
    const estimate = estimateEvent(event, { usualKmh, loadPerHour, config });
    const ctl = await readCtl(trx, today);
    const otherMain = await selectEvents(trx).where("is_main", "=", true).where("date", ">=", asDate(today)).where("id", "!=", id).executeTakeFirst();
    const isPast = daysUntil < 0;
    const readiness = isPast || hasPlan ? null : assessReadiness(event, { daysUntil, ctl, rampCtlMaxPerWeek, usualKmh, loadPerHour, config });
    return {
      event: { ...toSummary(event, today), waterStationsKm: event.waterStationsKm, route: event.route, safeFinish: event.safeFinish }, today, locked,
      estimateMin: estimate.minutes,
      /** Yang akan digantikan bila event ini dijadikan event utama. */
      otherMain: otherMain?.name ?? null,
      readiness: readiness?.status === "terlalu_singkat" ? { ...readiness, earliestDate: readiness.daysNeeded === null ? null : addDays(today, readiness.daysNeeded) } : readiness,
      road: isPast || !event.isMain ? null : await readRoad(trx, event, { today, ctl, config, foundationWeeks }),
      alert: hasPlan ? await readAlert(trx, today) : null,
      // Terkunci: tidak ada ajakan gowes sampai dokter mengizinkan (BR-PRG-12).
      plan: hasPlan && locked === null ? await readRacePlan(trx, { event, estimate, config, today, timezone, now, forecast }) : null,
      result: isPast || daysUntil === 0 ? await readResult(trx, event) : null,
    };
  });
}
