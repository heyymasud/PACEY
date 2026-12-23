// Fakta dari DB → input mesin aturan program + ringkasan untuk AI (arsitektur § 2.3, § 3.3c).
import type { Transaction } from "kysely";
import type { ProgramFacts } from "../ai/program";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { type Block, estimateLoad, type Goal, type Phase, type ProgramConfig, type ProgramInput } from "../rules/program";
import { addDays, localClock } from "../time";
import { weekdayOf } from "./week";

const HISTORY_DAYS = 28;
/** CTL lebih tua dari ini tidak menggambarkan kondisi sekarang (koneksi putus): dianggap tidak ada. */
const CTL_MAX_AGE_DAYS = 14;
/** Sesi yang masih berlaku; diganti, terlewat, dan dibatalkan tidak dihitung. */
export const ACTIVE_STATUSES = ["terjadwal", "digeser", "selesai"];
const DAY_MS = 86_400_000;

type Ride = { date: string; minutes: number; load: number };
type SavedSession = { date: string; hard: boolean; ride: boolean; minutes: number; load: number };

async function readRides(trx: Transaction<DB>, from: string, until: string, loadPerHour: ProgramConfig["loadPerHour"]): Promise<Ride[]> {
  const rows = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "moving_time_s", "load"]).where("is_cycling", "=", true)
    .where("date_local", ">=", asDate(from)).where("date_local", "<=", asDate(until)).orderBy("date_local").execute();
  // Ride tanpa HR tidak punya beban di intervals.icu: diperkirakan sebagai Zona 2 agar tidak dianggap istirahat.
  return rows.map((row) => ({ date: row.date, minutes: Math.round(row.moving_time_s / 60), load: row.load === null ? (row.moving_time_s / 3600) * loadPerHour[2] : Number(row.load) }));
}

async function readSessions(trx: Transaction<DB>, from: string, until: string, loadPerHour: ProgramConfig["loadPerHour"]): Promise<SavedSession[]> {
  const rows = await trx.selectFrom("session").select([dateText("date").as("date"), "category", "duration_min", "zone_target", "blocks"]).where("status", "in", ACTIVE_STATUSES)
    .where("date", ">=", asDate(from)).where("date", "<=", asDate(until)).execute();
  return rows.map((row) => ({
    date: row.date, hard: row.category === "berat", ride: row.category !== "istirahat", minutes: row.duration_min,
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

export type PlanInputs = { input: ProgramInput; facts: ProgramFacts; firstDate: string };

export async function readPlanInputs(trx: Transaction<DB>, weekStart: string, today: string, config: ProgramConfig): Promise<PlanInputs> {
  const athlete = await trx.selectFrom("athlete").select(["locked_reason", "timezone"]).executeTakeFirstOrThrow();
  const pause = await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst();
  const goal = await trx.selectFrom("goal").select(["primary_goal", "secondary_goal"]).executeTakeFirst();
  const profile = await trx.selectFrom("profile").select("long_ride_weekday").executeTakeFirst();
  const schedule = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
  const wellness = await trx.selectFrom("wellness").select("ctl").where("ctl", "is not", null)
    .where("date", "<=", asDate(today)).where("date", ">", asDate(addDays(today, -CTL_MAX_AGE_DAYS))).orderBy("date", "desc").limit(1).executeTakeFirst();
  const pastWeeks = await trx.selectFrom("program_week").select([dateText("week_start").as("start"), "phase", "cycle_no", "week_in_cycle"]).where("week_start", "<", asDate(weekStart)).orderBy("week_start").execute();

  const rides = await readRides(trx, addDays(weekStart, -HISTORY_DAYS), today, config.loadPerHour);
  const previousStart = addDays(weekStart, -7);
  const previousEnd = addDays(weekStart, -1);
  const sessions = await readSessions(trx, previousStart, addDays(weekStart, 6), config.loadPerHour);
  // Hari ini sudah gowes → sesi baru mulai besok.
  const from = today < weekStart ? weekStart : today;
  const firstDate = rides.some((ride) => ride.date === from) ? addDays(from, 1) : from;
  const planned = inRange(sessions, previousStart, previousEnd).filter((s) => s.ride);
  const ridden = inRange(rides, previousStart, previousEnd);

  return {
    firstDate,
    input: {
      firstWeekday: firstDate > addDays(weekStart, 6) ? 7 : weekdayOf(firstDate),
      historyWeeksAtStart: await readHistoryWeeks(trx, today, athlete.timezone),
      pastWeeks: pastWeeks.map((week) => ({ phase: week.phase as Phase, cycleNo: week.cycle_no, weekInCycle: week.week_in_cycle })),
      schedule: schedule.map((day) => ({ available: day.available, maxMinutes: day.max_minutes })),
      longRideWeekday: profile?.long_ride_weekday ?? null,
      ctl: wellness ? Number(wellness.ctl) : null,
      // Yang terbesar dari rencana dan kenyataan: satu ride terlewat tidak membuat minggu pemulihan nyaris kosong. Batas ramp tetap berlaku.
      previousWeekLoad: Math.max(sum(planned), sum(ridden)) || null,
      longestRecentRideMin: rides.length > 0 ? Math.max(...rides.map((ride) => ride.minutes)) : null,
      previousDayHard: sessions.some((s) => s.date === addDays(firstDate, -1) && s.hard),
      done: { hardSessions: inRange(sessions, weekStart, addDays(firstDate, -1)).filter((s) => s.hard).length, load: sum(inRange(rides, weekStart, today)) },
      goals: [goal?.primary_goal, goal?.secondary_goal].filter((g): g is Goal => g != null),
      locked: athlete.locked_reason !== null,
      paused: pause !== undefined,
      resume: null, // lanjut setelah jeda: S6-05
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
