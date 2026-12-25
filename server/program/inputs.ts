// Fakta dari DB → input mesin aturan program + ringkasan untuk AI (arsitektur § 2.3, § 3.3c).
import type { Transaction } from "kysely";
import type { ProgramFacts } from "../ai/program";
import { loadEventConfig } from "../config/event";
import { loadFreeRideRule } from "../config/program";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { readCtl } from "../event/fitness";
import { readEventsBetween, readMainEventFrom } from "../event/read";
import { readUsualKmh } from "../progress/speed";
import { estimateEvent, taperDaysFor, weeksSinceTaperStart } from "../rules/event";
import { type Block, estimateLoad, type Goal, type Phase, type MainEvent, type ProgramConfig, type ProgramInput } from "../rules/program";
import { isHardFreeRide } from "../rules/adjust";
import { isHard } from "../rules/session-change";
import { MISSED_CAUSE, readEasedOriginals } from "../session/apply";
import { ACTIVE_STATUSES } from "../session/status";
import { addDays, localClock } from "../time";
import { findResume, isWeekPaused, readPauses } from "./pause";
import { mondayOf, weekdayOf } from "./week";

const HISTORY_DAYS = 28;
const DAY_MS = 86_400_000;

type Ride = { date: string; minutes: number; load: number; free: boolean };
type SavedSession = { date: string; hard: boolean; ride: boolean; minutes: number; load: number };

async function readRides(trx: Transaction<DB>, from: string, until: string, loadPerHour: ProgramConfig["loadPerHour"]): Promise<Ride[]> {
  const rows = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "moving_time_s", "load", "session_id"]).where("is_cycling", "=", true)
    .where("date_local", ">=", asDate(from)).where("date_local", "<=", asDate(until)).orderBy("date_local").execute();
  // Ride tanpa HR tidak punya beban di intervals.icu: diperkirakan sebagai Zona 2 agar tidak dianggap istirahat.
  return rows.map((row) => ({ date: row.date, free: row.session_id === null, minutes: Math.round(row.moving_time_s / 60), load: row.load === null ? (row.moving_time_s / 3600) * loadPerHour[2] : Number(row.load) }));
}

async function readSessions(trx: Transaction<DB>, from: string, until: string, loadPerHour: ProgramConfig["loadPerHour"]): Promise<SavedSession[]> {
  const rows = await trx.selectFrom("session as s").select(["s.status", dateText("s.date").as("date"), "s.category", "s.duration_min", "s.zone_target", "s.blocks"])
    // Terlewat tetap bagian rencana, kecuali sudah dibuat ulang di hari lain (jangan dihitung dua kali, juga bila pindahannya lalu diganti).
    .where((eb) => eb.or([eb("s.status", "in", ACTIVE_STATUSES), eb.and([eb("s.status", "=", "terlewat"), eb.not(eb.exists(eb.selectFrom("session as m").select("m.id").whereRef("m.replaces_session_id", "=", "s.id").where("m.cause", "=", MISSED_CAUSE)))])]))
    .where("s.date", ">=", asDate(from)).where("s.date", "<=", asDate(until)).execute();
  return rows.map((row) => ({
    date: row.date, hard: row.category === "berat" && row.status !== "terlewat", ride: row.category !== "istirahat", minutes: row.duration_min,
    load: row.category === "istirahat" ? 0 : estimateLoad({ durationMin: row.duration_min, zoneTarget: row.zone_target, blocks: row.blocks as unknown as Block[] }, loadPerHour),
  }));
}

/** Lama riwayat sepeda sampai program pertama dibuat (BR-PRG-16); tetap sama sepanjang kalibrasi. */
async function readHistoryWeeks(trx: Transaction<DB>, today: string, timezone: string): Promise<number> {
  const firstRide = await trx.selectFrom("activity").select(dateText("date_local").as("date")).where("is_cycling", "=", true).orderBy("date_local").limit(1).executeTakeFirst();
  const firstWeek = await trx.selectFrom("program_week").select("created_at").orderBy("week_start").limit(1).executeTakeFirst();
  const start = firstWeek ? localClock(firstWeek.created_at, timezone).date : today;
  if (!firstRide || firstRide.date > start) return 0;
  return ((Date.parse(start) - Date.parse(firstRide.date)) / DAY_MS + 1) / 7;
}

const inRange = <T extends { date: string }>(rows: T[], from: string, until: string) => rows.filter((row) => row.date >= from && row.date <= until);
const sum = (rows: { load: number }[]) => rows.reduce((total, row) => total + row.load, 0);
const minutesOf = (rows: { minutes: number }[]) => rows.reduce((total, row) => total + row.minutes, 0);

/** Event dari dua hari terakhir minggu lalu sampai dua hari pertama minggu depan ikut menentukan hari ringan minggu ini. */
const NEAR_DAYS = 2;

const daysFrom = (from: string, date: string) => Math.round((Date.parse(date) - Date.parse(from)) / DAY_MS);

async function readEventInputs(trx: Transaction<DB>, weekStart: string, today: string, ctl: number | null, config: ProgramConfig): Promise<Pick<ProgramInput, "events" | "mainEvent">> {
  const { loadPerHour } = config;
  const eventConfig = await loadEventConfig();
  const usualKmh = await readUsualKmh(trx, today);
  const near = await readEventsBetween(trx, addDays(weekStart, -NEAR_DAYS), addDays(weekStart, 6 + NEAR_DAYS));
  const main = await readMainEventFrom(trx, addDays(weekStart, -7));
  let mainEvent: MainEvent | null = null;
  if (main) {
    const offset = daysFrom(weekStart, main.date);
    const taperDays = taperDaysFor(ctl, eventConfig.taperDaysByCtl);
    const taperStart = addDays(weekStart, -7 * weeksSinceTaperStart(offset, taperDays));
    const loadOf = async (monday: string) => {
      const planned = sum((await readSessions(trx, monday, addDays(monday, 6), loadPerHour)).filter((s) => s.ride));
      return Math.max(planned, sum(await readRides(trx, monday, addDays(monday, 6), loadPerHour)));
    };
    // Dua minggu terakhir: minggu pemulihan tepat sebelum taper tidak membuat tapernya nyaris kosong.
    mainEvent = { offset, taperDays, baseLoad: Math.max(await loadOf(addDays(taperStart, -7)), await loadOf(addDays(taperStart, -14))) || null };
  }
  return { mainEvent, events: near.map((event) => ({ weekday: daysFrom(weekStart, event.date), isMain: event.isMain, load: estimateEvent(event, { usualKmh, loadPerHour, config: eventConfig }).load })) };
}

export type PlanInputs = { input: ProgramInput; facts: ProgramFacts; firstDate: string };

export async function readPlanInputs(trx: Transaction<DB>, weekStart: string, today: string, config: ProgramConfig): Promise<PlanInputs> {
  const athlete = await trx.selectFrom("athlete").select(["locked_reason", "timezone"]).executeTakeFirstOrThrow();
  const pause = await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst();
  const goal = await trx.selectFrom("goal").select(["primary_goal", "secondary_goal"]).executeTakeFirst();
  const profile = await trx.selectFrom("profile").select("long_ride_weekday").executeTakeFirst();
  const schedule = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
  const ctl = await readCtl(trx, today);
  const pastWeeks = await trx.selectFrom("program_week").select([dateText("week_start").as("start"), "phase", "cycle_no", "week_in_cycle"]).where("week_start", "<", asDate(weekStart)).orderBy("week_start").execute();

  const rides = await readRides(trx, addDays(weekStart, -HISTORY_DAYS), today, config.loadPerHour);
  const pauses = await readPauses(trx, athlete.timezone);
  const countedWeeks = pastWeeks.filter((week) => !isWeekPaused(week.start, pauses));
  const resume = findResume(weekStart, pauses);
  const loadBeforePause = !resume ? 0 : Math.max(
    sum((await readSessions(trx, resume.loadWeek, addDays(resume.loadWeek, 6), config.loadPerHour)).filter((s) => s.ride)), sum(await readRides(trx, resume.loadWeek, addDays(resume.loadWeek, 6), config.loadPerHour)));
  const previousStart = addDays(weekStart, -7);
  const previousEnd = addDays(weekStart, -1);
  const sessions = await readSessions(trx, previousStart, addDays(weekStart, 6), config.loadPerHour);
  // Hari ini sudah gowes → sesi baru mulai besok.
  const from = today < weekStart ? weekStart : today;
  const firstDate = rides.some((ride) => ride.date === from) ? addDays(from, 1) : from;
  const dayBefore = addDays(firstDate, -1);
  const hardLoads = inRange(sessions, mondayOf(dayBefore), addDays(mondayOf(dayBefore), 6)).filter((s) => s.hard).map((s) => s.load);
  const freeRideRule = await loadFreeRideRule();
  const planned = inRange(sessions, previousStart, previousEnd).filter((s) => s.ride);
  const ridden = inRange(rides, previousStart, previousEnd);

  return {
    firstDate,
    input: {
      firstWeekday: firstDate > addDays(weekStart, 6) ? 7 : weekdayOf(firstDate),
      historyWeeksAtStart: await readHistoryWeeks(trx, today, athlete.timezone),
      pastWeeks: countedWeeks.map((week) => ({ phase: week.phase as Phase, cycleNo: week.cycle_no, weekInCycle: week.week_in_cycle })),
      schedule: schedule.map((day) => ({ available: day.available, maxMinutes: day.max_minutes })),
      longRideWeekday: profile?.long_ride_weekday ?? null,
      ctl,
      // Yang terbesar dari rencana dan kenyataan: satu ride terlewat tidak membuat minggu pemulihan nyaris kosong. Batas ramp tetap berlaku.
      previousWeekLoad: Math.max(sum(planned), sum(ridden)) || null,
      longestRecentRideMin: rides.length > 0 ? Math.max(...rides.map((ride) => ride.minutes)) : null,
      previousDayHard: sessions.some((s) => s.date === dayBefore && s.hard) || (await readEasedOriginals(trx, dayBefore, dayBefore)).some(({ kind }) => isHard(kind)) || rides.some((ride) => ride.date === dayBefore && ride.free && isHardFreeRide({ load: ride.load, zone3PlusMin: 0 }, hardLoads, freeRideRule)),
      done: { hardSessions: inRange(sessions, weekStart, addDays(firstDate, -1)).filter((s) => s.hard).length, load: sum(inRange(rides, weekStart, today)) },
      goals: [goal?.primary_goal, goal?.secondary_goal].filter((g): g is Goal => g != null),
      locked: athlete.locked_reason !== null,
      paused: pause !== undefined,
      ...(await readEventInputs(trx, weekStart, today, ctl, config)),
      resume: resume && { pauseDays: resume.pauseDays, loadBeforePause },
      config,
    },
    facts: {
      goals: [goal?.primary_goal, goal?.secondary_goal].filter((g): g is Goal => g != null),
      recentWeeks: [4, 3, 2, 1].map((ago) => {
        const week = inRange(rides, addDays(weekStart, -7 * ago), addDays(weekStart, -7 * ago + 6));
        return { rides: week.length, minutes: minutesOf(week), load: Math.round(sum(week)) };
      }),
      lastWeek: !pastWeeks.some((week) => week.start === previousStart) ? null : { plannedSessions: planned.length, plannedMin: minutesOf(planned), rides: ridden.length, minutes: minutesOf(ridden) },
    },
  };
}
