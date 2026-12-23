// Data halaman Hari ini (FR-DSB-01…04; arsitektur § 8.2). Satu transaksi baca; UI hanya menampilkan.
import type { Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import { loadProgramConfig } from "../config/program";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { isWeekGutted } from "../program/gutted";
import { ACTIVE_STATUSES } from "../program/inputs";
import { mondayOf } from "../program/week";
import { freshnessLabel, freshnessPct } from "../rules/freshness";
import { estimateZoneLimits, type HrEstimate, hrRange } from "../rules/hr-range";
import { type Block, estimateLoad, type ProgramConfig } from "../rules/program";
import { addDays } from "../time";

const TREND_DAYS = 42; // sepanjang jendela CTL
const RECENT_RIDES = 5;

const estimateSchema = z.object({ max_base: z.number(), max_per_year: z.number(), zone_upper_pct: z.array(z.number()).min(5) });

const toNumber = (value: string | null | undefined) => (value == null ? null : Number(value));

function readForm(ctl: string | null | undefined, atl: string | null | undefined) {
  const pct = freshnessPct(toNumber(ctl), toNumber(atl)); // CTL 0 → null (AC-DAT-03)
  if (pct === null) return null;
  const rounded = Math.round(pct); // label dari angka yang tampil, supaya keduanya tidak berselisih di batas
  return { pct: rounded, label: freshnessLabel(rounded) };
}

async function readBody(trx: Transaction<DB>, date: string) {
  const days = await trx.selectFrom("wellness").select([dateText("date").as("date"), "sleep_s", "resting_hr", "ctl", "atl", "feeling"])
    .where("date", ">", asDate(addDays(date, -TREND_DAYS))).where("date", "<=", asDate(date)).orderBy("date").execute();
  const today = days.find((day) => day.date === date);
  return {
    body: { sleepH: today?.sleep_s ? Math.round(today.sleep_s / 360) / 10 : null, restingHr: today?.resting_hr ?? null, form: readForm(today?.ctl, today?.atl), feeling: today?.feeling ?? null },
    trend: days.flatMap((day) => (day.ctl === null ? [] : [{ date: day.date, ctl: Number(day.ctl), formPct: readForm(day.ctl, day.atl)?.pct ?? null }])),
  };
}

async function readZoneLimits(trx: Transaction<DB>, hrZones: number[] | null | undefined, year: number, estimate: HrEstimate) {
  if (hrZones && hrZones.length > 0) return { limits: hrZones, estimated: false };
  const profile = await trx.selectFrom("profile").select("birth_year").executeTakeFirst();
  return { limits: profile?.birth_year ? estimateZoneLimits(year - profile.birth_year, estimate) : [], estimated: true };
}

type Zones = Awaited<ReturnType<typeof readZoneLimits>>;

/** null = belum disusun, atau sedang disusun ulang setelah kunci dibuka. */
async function readWeek(trx: Transaction<DB>, userId: string, date: string, zones: Zones, loadPerHour: ProgramConfig["loadPerHour"]) {
  const weekStart = mondayOf(date);
  const week = await trx.selectFrom("program_week").select(["phase", "week_in_cycle", "explanation"]).where("week_start", "=", asDate(weekStart)).executeTakeFirst();
  if (!week || (await isWeekGutted(trx, userId, weekStart, date))) return null;
  const rows = await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "category", "duration_min", "zone_target", "blocks", "status", "explanation"])
    .where("status", "in", ACTIVE_STATUSES).where("date", ">=", asDate(weekStart)).where("date", "<=", asDate(addDays(weekStart, 6))).orderBy("date").orderBy("id").execute();
  const sessions = rows.map((row) => ({
    id: row.id, date: row.date, kind: row.kind, durationMin: row.duration_min, blocks: row.blocks as unknown as Block[], zoneTarget: row.zone_target,
    hrRange: hrRange(row.zone_target, zones.limits), status: row.status, explanation: row.explanation,
  }));
  const ridden = await trx.selectFrom("activity").select((eb) => [eb.fn.sum<string | null>("load").as("load"), eb.fn.countAll<string>().filterWhere("load", "is", null).as("unrated")]).where("is_cycling", "=", true)
    // Program pertama mulai di tengah minggu: ride sebelum hari pertamanya bukan bagian rencana.
    .where("date_local", ">=", asDate(sessions[0]?.date ?? weekStart)).where("date_local", "<=", asDate(date)).executeTakeFirst();
  return {
    phase: week.phase, recovery: week.week_in_cycle === 4, explanation: week.explanation, sessions,
    load: { done: Math.round(Number(ridden?.load ?? 0)), unratedRides: Number(ridden?.unrated ?? 0), planned: Math.round(sessions.filter((s) => s.kind !== "istirahat").reduce((sum, s) => sum + estimateLoad(s, loadPerHour), 0)) },
  };
}

async function readRides(trx: Transaction<DB>) {
  const rows = await trx.selectFrom("activity").select(["intervals_id", dateText("date_local").as("date"), "moving_time_s", "distance_m", "load"])
    .where("is_cycling", "=", true).orderBy("start_at", "desc").limit(RECENT_RIDES).execute();
  return rows.map((row) => ({ intervalsId: row.intervals_id, date: row.date, minutes: Math.round(row.moving_time_s / 60), km: row.distance_m === null ? null : Math.round(Number(row.distance_m) / 100) / 10, load: toNumber(row.load) }));
}

/** Bendera merah berlaku sampai ditutup izin dokter; level lain hanya untuk harinya. Evaluasi sinyal: S6. */
async function readAlert(trx: Transaction<DB>, date: string, feeling: string | null) {
  const alerts = await trx.selectFrom("safety_alert").select("level").where("resolved_at", "is", null)
    .where((eb) => eb.or([eb("level", "=", "merah"), eb("date", "=", asDate(date))])).execute();
  const level = ["merah", "oranye", "kuning"].find((l) => alerts.some((alert) => alert.level === l));
  return level ?? (feeling === "sakit" ? "oranye" : null); // BR-SAF-02
}

export async function loadToday(userId: string, now = new Date()) {
  const [{ loadPerHour }, estimate] = await Promise.all([loadProgramConfig(), getConfig("hr.estimate").then((value) => estimateSchema.parse(value))]);
  return withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    const connection = await trx.selectFrom("connection").select(["status", "last_sync_at", "hr_zones"]).executeTakeFirst();
    const { body, trend } = await readBody(trx, date);
    const zones = await readZoneLimits(trx, connection?.hr_zones, Number(date.slice(0, 4)), estimate);
    return {
      date, body, trend, locked,
      hrEstimated: zones.estimated,
      // Terkunci → sesi tidak ditampilkan sebagai tugas (BR-PRG-12).
      week: locked ? null : await readWeek(trx, userId, date, zones, loadPerHour),
      weather: { available: false }, // S6-02
      alert: await readAlert(trx, date, body.feeling),
      rides: await readRides(trx),
      connection: connection?.status ?? "belum",
      lastSyncAt: connection?.last_sync_at ?? null,
    };
  });
}
