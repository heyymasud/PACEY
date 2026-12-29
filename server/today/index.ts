// Data halaman Hari ini (FR-DSB-01…04; arsitektur § 8.2). Satu transaksi baca; UI hanya menampilkan.
import { sql, type Transaction } from "kysely";
import { isSoFar, isWristSensor, viewHrChart, viewRecording } from "../assessment";
import { getNumberConfig } from "../config";
import { loadProgramConfig } from "../config/program";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readEventCard, readWeekEvents } from "../event/view";
import { isWeekGutted } from "../program/gutted";
import { readZones, selectSessions, type SessionView, toSessionView, type Zones } from "../program/session-view";
import { mondayOf } from "../program/week";
import { readProgressCard } from "../progress/view";
import { freshnessLabel, freshnessPct } from "../rules/freshness";
import { describeRecording } from "../rules/insight";
import { estimateLoad, type ProgramConfig } from "../rules/program";
import { readAlert, readEvaluation } from "../safety";
import { toKmh } from "../insight/facts";
import { MISSED_CAUSE } from "../session/apply";
import { ACTIVE_STATUSES, OPEN_STATUSES } from "../session/status";
import { readAfterRide } from "../session/after-ride";
import { oldestValidCard } from "../session/context";
import { readWeatherCard } from "../session/weather-card";
import { readFuelLevelCard } from "../session/fueling-card";
import { readZoneCard } from "../session/zone-card";
import { addDays, formatTimeOfDay, localClock } from "../time";
import { type ForecastOptions, loadUserForecast, readRideStart, SCREEN_TIMEOUT_MS, viewWeather } from "../weather";

const TREND_DAYS = 42; // sepanjang jendela CTL
const RECENT_RIDES = 5;
/** Hari tanpa sesi: cuaca untuk satu jam gowes. */
const DEFAULT_RIDE_MIN = 60;

const toNumber = (value: string | null | undefined) => (value == null ? null : Number(value));

function readForm(ctl: string | null | undefined, atl: string | null | undefined) {
  const pct = freshnessPct(toNumber(ctl), toNumber(atl)); // CTL 0 → null (AC-DAT-03)
  if (pct === null) return null;
  const rounded = Math.round(pct); // label dari angka yang tampil, supaya keduanya tidak berselisih di batas
  return { pct: rounded, label: freshnessLabel(rounded) };
}

async function readBody(trx: Transaction<DB>, date: string) {
  const days = await trx.selectFrom("wellness").select([dateText("date").as("date"), "sleep_s", "resting_hr", "ctl", "atl", "feeling", "illness"])
    .where("date", ">", asDate(addDays(date, -TREND_DAYS))).where("date", "<=", asDate(date)).orderBy("date").execute();
  const today = days.find((day) => day.date === date);
  return {
    body: { sleepH: today?.sleep_s ? Math.round(today.sleep_s / 360) / 10 : null, restingHr: today?.resting_hr ?? null, form: readForm(today?.ctl, today?.atl), feeling: today?.feeling ?? null, illness: today?.illness ?? null },
    trend: days.flatMap((day) => (day.ctl === null ? [] : [{ date: day.date, ctl: Number(day.ctl), formPct: readForm(day.ctl, day.atl)?.pct ?? null }])),
  };
}

/** null = belum disusun, atau sedang disusun ulang setelah kunci dibuka. */
async function readWeek(trx: Transaction<DB>, userId: string, date: string, zones: Zones, loadPerHour: ProgramConfig["loadPerHour"]) {
  const weekStart = mondayOf(date);
  const week = await trx.selectFrom("program_week").select(["phase", "week_in_cycle", "explanation"]).where("week_start", "=", asDate(weekStart)).executeTakeFirst();
  if (!week || (await isWeekGutted(trx, userId, weekStart, date))) return null;
  const rows = await selectSessions(trx).where("status", "in", [...ACTIVE_STATUSES, "terlewat"])
    .where("date", ">=", asDate(weekStart)).where("date", "<=", asDate(addDays(weekStart, 6))).orderBy("date").orderBy("id").execute();
  const sessions = rows.map((row) => toSessionView(row, zones));
  // Sesi terlewat yang sudah dibuat ulang di hari lain tidak dihitung dua kali.
  const repeated = await trx.selectFrom("session").select("replaces_session_id").where("cause", "=", MISSED_CAUSE).execute();
  const planned = sessions.filter((s) => s.kind !== "istirahat" && !(s.status === "terlewat" && repeated.some((row) => row.replaces_session_id === s.id)));
  const ridden = await trx.selectFrom("activity").select((eb) => [eb.fn.sum<string | null>("load").as("load"), eb.fn.countAll<string>().filterWhere("load", "is", null).as("unrated")]).where("is_cycling", "=", true)
    // Program pertama mulai di tengah minggu: ride sebelum hari pertamanya bukan bagian rencana.
    .where("date_local", ">=", asDate(sessions[0]?.date ?? weekStart)).where("date_local", "<=", asDate(date)).executeTakeFirst();
  return {
    phase: week.phase, recovery: week.week_in_cycle === 4, explanation: week.explanation, sessions, events: await readWeekEvents(trx, weekStart),
    sessionCount: { done: planned.filter((s) => s.status === "selesai").length, total: planned.length },
    load: { done: Math.round(Number(ridden?.load ?? 0)), unratedRides: Number(ridden?.unrated ?? 0), planned: Math.round(planned.reduce((sum, s) => sum + estimateLoad(s, loadPerHour), 0)) },
  };
}

async function readRides(trx: Transaction<DB>, today: string, timezone: string) {
  const wrist = await isWristSensor(trx);
  const okRatio = await getNumberConfig("ins.duration_ok_ratio");
  const rows = await trx.selectFrom("activity as a").leftJoin("session_assessment as s", "s.session_id", "a.session_id").leftJoin("session as p", "p.id", "a.session_id")
    .select(["a.id", dateText("a.date_local").as("date"), "a.moving_time_s", "a.distance_m", "a.load", "a.start_at", "a.avg_speed_ms", "a.hr_quality", "a.hr_summary", "a.ride_kind", "p.kind", "s.label", "s.duration_ratio"])
    .where("a.is_cycling", "=", true).orderBy("a.start_at", "desc").limit(RECENT_RIDES).execute();
  const recording = rows[0] ? await viewRecording(rows[0], wrist) : null;
  return rows.map((row, i) => ({ id: row.id, kind: row.kind, startTime: formatTimeOfDay(localClock(row.start_at, timezone).minutes), kmh: row.avg_speed_ms === null ? null : toKmh(row.avg_speed_ms),
    hr: i === 0 ? viewHrChart(row, wrist) : null, // hanya ride terakhir yang bergambar
    hrNote: i === 0 && recording ? describeRecording(recording) : null,
    date: row.date, label: isSoFar({ date: row.date, today, isDurationOk: Number(row.duration_ratio) >= okRatio }) ? null : row.label, minutes: Math.round(row.moving_time_s / 60), km: row.distance_m === null ? null : Math.round(Number(row.distance_m) / 100) / 10, load: toNumber(row.load) }));
}

/** Cuaca jam gowes hari ini dan usulan untuk sesi hari ini atau besok. */
async function readWeather(trx: Transaction<DB>, sessions: SessionView[], forecast: Awaited<ReturnType<typeof loadUserForecast>>, { date, timezone, now, isStopped }: { date: string; timezone: string; now: Date; isStopped: boolean }) {
  const today = sessions.find((session) => session.date === date && session.kind !== "istirahat");
  // Dibaca lewat tanggal, bukan dari minggu yang tampil: Minggu malam, "besok" sudah minggu berikutnya.
  const open = isStopped ? [] : await trx.selectFrom("session").select("id").where("status", "in", OPEN_STATUSES).where("date", ">=", asDate(date)).where("date", "<=", asDate(addDays(date, 1))).execute();
  return {
    weather: await viewWeather(forecast, { date, startMin: await readRideStart(trx, today?.rideTime ?? null), durationMin: today?.durationMin ?? DEFAULT_RIDE_MIN, timezone }, now),
    weatherCard: await readWeatherCard(trx, open.map(({ id }) => id), now),
  };
}

export async function loadToday(userId: string, now = new Date(), options: ForecastOptions = {}) {
  const { loadPerHour } = await loadProgramConfig();
  const forecast = await loadUserForecast(userId, { timeoutMs: SCREEN_TIMEOUT_MS, ...options, now });
  return withUser(userId, async (trx) => {
    const { date, timezone } = await readLocalClock(trx, now);
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    const connection = await trx.selectFrom("connection").select(["status", "last_sync_at"]).executeTakeFirst();
    const { body, trend } = await readBody(trx, date);
    const zones = await readZones(trx, date);
    const pause = await trx.selectFrom("pause").select(["reason", sql<string>`(started_at at time zone ${timezone})::date::text`.as("since")]).where("ended_at", "is", null).executeTakeFirst();
    const week = locked || pause ? null : await readWeek(trx, userId, date, zones, loadPerHour);
    const alert = await readAlert(trx, date);
    return {
      date, body, trend, locked,
      hrEstimated: zones.estimated,
      // Terkunci → sesi tidak ditampilkan sebagai tugas (BR-PRG-12).
      week,
      pause: pause ?? null,
      ...(await readWeather(trx, week?.sessions ?? [], forecast, { date, timezone, now, isStopped: week === null })),
      afterRide: await readAfterRide(trx, week?.sessions.find((session) => session.date === date), { date, timezone, now }),
      zoneCard: locked ? null : await readZoneCard(trx, await oldestValidCard(now)),
      fuelLevelCard: await readFuelLevelCard(trx, await oldestValidCard(now), now),
      alert,
      event: await readEventCard(trx, date),
      /** Tanda yang datanya belum cukup: tidak pernah ditampilkan sebagai aman. */
      uncheckedSignals: !locked && !pause ? (await readEvaluation(trx, date)).unknown : [],
      rides: await readRides(trx, date, timezone),
      progress: await readProgressCard(trx, date),
      connection: connection?.status ?? "belum",
      lastSyncAt: connection?.last_sync_at ?? null,
    };
  });
}
