// Isi halaman Progres, kartu di Hari ini, dan rapor bulanan (FR-GAM-02, FR-GAM-05, UF-14).
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { isOffroadWrist, isWristSensor } from "../assessment";
import { loadProgressConfig } from "../config/progress";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { t } from "../i18n";
import { mondayOf } from "../program/week";
import { BADGES, isConsistent } from "../rules/badge";
import { buildProof, findFitnessDrop, PACE_BASE_DAYS } from "../rules/proof";
import { summarizeWeeks } from "../rules/xp";
import { isProgramStopped } from "../safety";
import { addDays } from "../time";
import { readHistory, readSince } from "./history";
import { applyProgress } from "./index";

/** Bukti progres di halaman Progres: 4 minggu terakhir. */
const PROOF_DAYS = 28;
/** Jeda gowes yang lebih lama dari ini tidak dibandingkan lagi. */
const AWAY_LOOKBACK_DAYS = 365;

export const progressPatchSchema = z.union([z.object({ gender: z.enum(["pria", "wanita"]) }).strict(), z.object({ seenTier: z.number().int().min(1).max(6) }).strict()]);
export const monthSchema = z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/);

export async function saveProgressChoice(userId: string, patch: z.infer<typeof progressPatchSchema>): Promise<void> {
  await withUser(userId, async (trx) => {
    if ("gender" in patch) await trx.insertInto("avatar_state").values({ user_id: userId, gender: patch.gender }).onConflict((oc) => oc.column("user_id").doUpdateSet({ gender: patch.gender })).execute();
    else await trx.updateTable("avatar_state").set({ seen_tier: sql<number>`least(${patch.seenTier}, tier)` }).execute();
  });
}

async function readAvatar(trx: Transaction<DB>) {
  const row = await trx.selectFrom("athlete as u").leftJoin("avatar_state as a", "a.user_id", "u.user_id").leftJoin("profile as p", "p.user_id", "u.user_id").select(["a.gender", "a.tier", "a.seen_tier", "p.sex"]).executeTakeFirstOrThrow();
  return { gender: (row.gender ?? row.sex ?? "pria") as "pria" | "wanita", tier: row.tier ?? 1, seenTier: row.seen_tier ?? 1 };
}

/** Foto profil di kepala layar. */
export const loadAvatar = (userId: string) => withUser(userId, async (trx) => { const { gender, tier } = await readAvatar(trx); return { gender, tier }; });

const readBody = async (trx: Transaction<DB>, from: string, to: string) =>
  (await trx.selectFrom("wellness").select([dateText("date").as("date"), "ctl", "resting_hr", "weight_kg"]).where("date", ">=", asDate(from)).where("date", "<=", asDate(to)).orderBy("date").execute())
    .map((row) => ({ date: row.date, ctl: row.ctl === null ? null : Number(row.ctl), restingHr: row.resting_hr, weightKg: row.weight_kg === null ? null : Number(row.weight_kg) }));

/** BR-GAM-09: hanya ride jalan raya dengan detak yang bisa dipercaya. */
async function readPacedRides(trx: Transaction<DB>, from: string, to: string) {
  const wrist = await isWristSensor(trx);
  const rows = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "avg_speed_ms", "ride_kind", sql<string | null>`hr_summary->'chart'->>'avgBpm'`.as("bpm")])
    .where("is_cycling", "=", true).where("ride_kind", "=", "road").where("hr_quality", "=", "ok").where("date_local", ">=", asDate(from)).where("date_local", "<=", asDate(to)).execute();
  return rows.flatMap((row) => (row.bpm === null || row.avg_speed_ms === null || isOffroadWrist(row.ride_kind, wrist) ? [] : [{ date: row.date, bpm: Number(row.bpm), kmh: Number(row.avg_speed_ms) * 3.6 }]));
}

async function readProof(trx: Transaction<DB>, from: string, to: string) {
  const goal = await trx.selectFrom("goal").select(["primary_goal", "secondary_goal"]).executeTakeFirst();
  const lookback = addDays(to, 1 - PROOF_DAYS);
  return buildProof({
    from, to, body: await readBody(trx, from < lookback ? from : lookback, to), rides: await readPacedRides(trx, addDays(from, -PACE_BASE_DAYS), to),
    wantsWeight: goal?.primary_goal === "turun_berat" || goal?.secondary_goal === "turun_berat",
  });
}

const previousMonth = (date: string) => addDays(`${date.slice(0, 7)}-01`, -1).slice(0, 7);

/** Disamakan dulu dengan riwayat, jadi angkanya selalu yang terkini. */
export async function loadProgress(userId: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const { today, since, config, xp, missions } = await applyProgress(trx, userId, now);
    const connection = await trx.selectFrom("connection").select("status").executeTakeFirst();
    const earned = await trx.selectFrom("badge").select(["badge_key", dateText("earned_on").as("date")]).execute();
    const rides = await trx.selectFrom("activity").select(dateText("date_local").as("date")).distinct().where("is_cycling", "=", true).where("date_local", ">", asDate(addDays(today, -AWAY_LOOKBACK_DAYS))).execute();
    const lastMonth = previousMonth(today);
    return {
      hasProgram: since !== null, isConnected: connection?.status === "terhubung", isStopped: await isProgramStopped(trx),
      ...(await readAvatar(trx)), xp, thresholds: config.thresholds, values: config.xp,
      missions,
      badges: BADGES.map((key) => ({ key, date: earned.find(({ badge_key }) => badge_key === key)?.date ?? null })).toSorted((a, b) => Number(a.date === null) - Number(b.date === null)),
      badgeRules: { rideKm: config.badge.ride_km, climbM: config.badge.climb_m, totalKm: config.badge.total_km, weeks: config.badge.weeks },
      proof: await readProof(trx, addDays(today, 1 - PROOF_DAYS), today),
      /** AC-GAM-03. */
      away: findFitnessDrop(rides.map(({ date }) => date), await readBody(trx, addDays(today, -AWAY_LOOKBACK_DAYS), today), today, config.awayDays),
      /** null = belum ada rapor. */
      lastMonth: since !== null && since.slice(0, 7) <= lastMonth ? lastMonth : null,
    };
  });
}

/** Ringkasan untuk kartu di Hari ini: dibaca apa adanya, penyamaannya oleh job dan halaman Progres. */
export async function readProgressCard(trx: Transaction<DB>, today: string) {
  const { thresholds } = await loadProgressConfig();
  const { total } = await trx.selectFrom("xp_ledger").select((eb) => eb.fn.sum<string | null>("xp").as("total")).executeTakeFirstOrThrow();
  const missions = await trx.selectFrom("mission").select("status").where("week_start", "=", asDate(mondayOf(today))).where("status", "!=", "dilewati").execute();
  const { gender, tier } = await readAvatar(trx);
  return { gender, tier, xp: Number(total ?? 0), thresholds, missions: { done: missions.filter(({ status }) => status === "selesai").length, total: missions.length } };
}

/** null = bulannya belum selesai atau sebelum program pertama. */
export async function loadMonthReport(userId: string, month: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const config = await loadProgressConfig();
    const { date: today } = await readLocalClock(trx, now);
    const since = await readSince(trx);
    const from = `${month}-01`;
    const to = addDays(`${addDays(from, 31).slice(0, 7)}-01`, -1);
    if (since === null || to < since || to >= today) return null;
    const inMonth = ({ date }: { date: string }) => date >= from && date <= to;
    const rides = await trx.selectFrom("activity").select([sql<number>`count(*)::int`.as("count"), sql<number>`coalesce(sum(distance_m), 0)::float8`.as("meters"), sql<number>`coalesce(max(distance_m), 0)::float8`.as("longest"), sql<number>`coalesce(sum(moving_time_s), 0)::float8`.as("seconds")])
      .where("is_cycling", "=", true).where("date_local", ">=", asDate(from)).where("date_local", "<=", asDate(to)).executeTakeFirstOrThrow();
    const weeks = summarizeWeeks(await readHistory(trx, since, today)).filter(({ weekStart, planned }) => planned > 0 && inMonth({ date: addDays(weekStart, 6) }));
    const { total } = await trx.selectFrom("xp_ledger").select((eb) => eb.fn.sum<string | null>("xp").as("total")).where("date_local", ">=", asDate(from)).where("date_local", "<=", asDate(to)).executeTakeFirstOrThrow();
    const earned = await trx.selectFrom("badge").select(["badge_key", dateText("earned_on").as("date")]).execute();
    return {
      month, rides: rides.count, km: Math.round(rides.meters / 1000), minutes: Math.round(rides.seconds / 60), longestKm: Math.round(rides.longest / 1000),
      weeks: { consistent: weeks.filter((week) => isConsistent(week, config.badge.week_ok_ratio)).length, total: weeks.length },
      xp: Number(total ?? 0), badges: BADGES.filter((key) => earned.some(({ badge_key, date }) => badge_key === key && inMonth({ date }))),
      badgeRules: { rideKm: config.badge.ride_km, climbM: config.badge.climb_m, totalKm: config.badge.total_km, weeks: config.badge.weeks },
      proof: await readProof(trx, from, to),
    };
  });
}

/** progress.monthly: tanggal 1, sekali per bulan; isinya dihitung saat dibuka. */
export async function announceMonthReport(userId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    const month = previousMonth((await readLocalClock(trx, now)).date);
    const url = `/rapor/${month}`;
    const { count } = await trx.selectFrom("activity").select((eb) => eb.fn.countAll<string>().as("count")).where("is_cycling", "=", true).where(sql<string>`to_char(date_local, 'YYYY-MM')`, "=", month).executeTakeFirstOrThrow();
    const since = await readSince(trx);
    if (since === null || since.slice(0, 7) > month || Number(count) === 0) return;
    if (await trx.selectFrom("notification").select("id").where("url", "=", url).limit(1).executeTakeFirst()) return;
    await trx.insertInto("notification").values({ user_id: userId, kind: "rapor_bulanan", title: t("Rapor bulananmu siap"), body: t("Lihat apa yang berubah selama sebulan terakhir."), url, created_at: now }).execute();
  });
}
