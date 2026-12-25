// XP, tier, misi, dan lencana disamakan dengan riwayat (FR-GAM-01…06, EC-GAM-01). Hitung mundur dan koreksi memakai jalan yang sama; aman diulang kapan saja.
import { sql, type Transaction } from "kysely";
import { loadProgressConfig, type ProgressConfig } from "../config/progress";
import { lockAthlete, withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { t } from "../i18n";
import { mondayOf } from "../program/week";
import { listBadges } from "../rules/badge";
import { type Mission, type MissionProgress, planMissions, trackMission } from "../rules/mission";
import { listXp, summarizeWeeks, tierFor, type WeekFacts, type XpEntry } from "../rules/xp";
import { isProgramStopped } from "../safety";
import { addDays } from "../time";
import { readHistory, readSince } from "./history";

/** Kecepatan biasanya dibaca dari ride sejauh ini. */
const USUAL_DAYS = 56;

async function readUsualKmh(trx: Transaction<DB>, today: string): Promise<number | null> {
  const row = await trx.selectFrom("activity").select(sql<number | null>`percentile_cont(0.5) within group (order by avg_speed_ms::float8) * 3.6`.as("kmh"))
    .where("is_cycling", "=", true).where("avg_speed_ms", ">", "0").where("date_local", ">", asDate(addDays(today, -USUAL_DAYS))).executeTakeFirst();
  return row?.kmh ?? null;
}

const emptyWeek = (weekStart: string): WeekFacts => ({ weekStart, planned: 0, done: [], longestMin: 0, rests: 0, restsTaken: [], checkins: [], longestRideKm: 0, isCut: false });

export type MissionView = Pick<Mission, "kind"> & MissionProgress;

/** Misi minggu ini dibuat sekali; misi minggu lalu masih dinilai karena ride-nya bisa terlambat masuk. Hasil "selesai" tidak dicabut. */
async function syncMissions(trx: Transaction<DB>, userId: string, weeks: WeekFacts[], today: string, config: ProgressConfig): Promise<MissionView[]> {
  const thisWeek = mondayOf(today);
  const read = () => trx.selectFrom("mission").select([dateText("week_start").as("weekStart"), "kind", "target", "status"]).where("week_start", ">=", asDate(addDays(thisWeek, -7))).execute();
  const factsOf = (weekStart: string) => weeks.find((week) => week.weekStart === weekStart) ?? emptyWeek(weekStart);
  let rows = await read();
  if (!rows.some(({ weekStart }) => weekStart === thisWeek) && !(await isProgramStopped(trx))) {
    const plan = await trx.selectFrom("program_week").select("week_in_cycle").where("week_start", "=", asDate(thisWeek)).executeTakeFirst();
    const planned = planMissions(factsOf(thisWeek), { today, usualKmh: await readUsualKmh(trx, today), isRecovery: plan?.week_in_cycle === 4 }, config.mission);
    if (planned.length > 0) await trx.insertInto("mission").values(planned.map((mission) => ({ user_id: userId, week_start: thisWeek, ...mission }))).execute();
    rows = await read();
  }
  const missions = rows.map((row) => ({ ...row, kind: row.kind as Mission["kind"] }));
  const views: MissionView[] = [];
  for (const { weekStart, kind, target, status } of missions) {
    const progress = status === "selesai" ? { status, count: target, target } as const : trackMission({ kind, target }, missions.filter((other) => other.weekStart === weekStart), factsOf(weekStart), today);
    if (progress.status !== status) {
      const sunday = addDays(weekStart, 6);
      await trx.updateTable("mission").set({ status: progress.status, ...(progress.status === "selesai" ? { completed_on: today < sunday ? today : sunday, target: progress.target } : {}) }).where("week_start", "=", asDate(weekStart)).where("kind", "=", kind).execute();
    }
    if (weekStart === thisWeek) views.push({ kind, ...progress });
  }
  return views;
}

/** Selisihnya saja yang ditulis: baris yang tidak berubah tidak disentuh, yang dasarnya hilang dihapus. */
async function syncLedger(trx: Transaction<DB>, userId: string, entries: XpEntry[]): Promise<void> {
  const keyOf = ({ source, id }: Pick<XpEntry, "source" | "id">) => `${source}|${id}`;
  const rows = await trx.selectFrom("xp_ledger").select(["source_type", "source_id", "xp", dateText("date_local").as("date")]).execute();
  const stored = new Map(rows.map((row) => [`${row.source_type}|${row.source_id}`, row]));
  const wanted = new Set(entries.map(keyOf));
  const changed = entries.filter((entry) => { const row = stored.get(keyOf(entry)); return !row || row.xp !== entry.xp || row.date !== entry.date; });
  if (changed.length > 0) {
    await trx.insertInto("xp_ledger").values(changed.map(({ source, id, xp, date }) => ({ user_id: userId, source_type: source, source_id: id, xp, date_local: date })))
      .onConflict((oc) => oc.columns(["user_id", "source_type", "source_id"]).doUpdateSet((eb) => ({ xp: eb.ref("excluded.xp"), date_local: eb.ref("excluded.date_local") }))).execute();
  }
  for (const row of rows.filter((stale) => !wanted.has(`${stale.source_type}|${stale.source_id}`))) {
    await trx.deleteFrom("xp_ledger").where("source_type", "=", row.source_type).where("source_id", "=", row.source_id).execute();
  }
}

/** BR-GAM-04: tier hanya dinaikkan; XP yang dikoreksi turun tidak menurunkannya. */
async function raiseTier(trx: Transaction<DB>, userId: string, tier: number, now: Date): Promise<void> {
  const raised = await trx.updateTable("avatar_state").set({ tier, tier_reached_at: now }).where("tier", "<", tier).returning("tier").executeTakeFirst();
  if (!raised) return;
  await trx.insertInto("notification").values({ user_id: userId, kind: "tier", title: t("Kamu naik ke tier {tier}", { tier }), body: t("Avatarmu berubah. Lihat juga apa yang membaik selama ini."), url: "/progres", created_at: now }).execute();
}

/** Pemanggil sudah di dalam transaksi pengguna. */
export async function applyProgress(trx: Transaction<DB>, userId: string, now: Date) {
  await lockAthlete(trx);
  const config = await loadProgressConfig();
  const { date: today } = await readLocalClock(trx, now);
  await trx.insertInto("avatar_state").values({ user_id: userId }).onConflict((oc) => oc.doNothing()).execute();
  const since = await readSince(trx);
  if (since === null) return { today, since, config, xp: 0, missions: [] };
  const history = await readHistory(trx, since, today);
  const weeks = summarizeWeeks(history);
  const missions = await syncMissions(trx, userId, weeks, today, config);

  const earned = listBadges(history, weeks, config.badge);
  if (earned.length > 0) await trx.insertInto("badge").values(earned.map(({ key, date }) => ({ user_id: userId, badge_key: key, earned_on: date }))).onConflict((oc) => oc.doNothing()).execute();
  const badges = await trx.selectFrom("badge").select(["badge_key", dateText("earned_on").as("date")]).execute();
  const done = await trx.selectFrom("mission").select([dateText("week_start").as("weekStart"), "kind", dateText("completed_on").as("date")]).where("status", "=", "selesai").execute();
  const entries: XpEntry[] = [
    ...listXp(history, weeks, config.xp),
    ...done.map(({ weekStart, kind, date }): XpEntry => ({ source: "misi", id: `${weekStart}:${kind}`, xp: config.xp.misi, date })),
    ...badges.map(({ badge_key, date }): XpEntry => ({ source: "lencana", id: badge_key, xp: config.xp.lencana, date })),
  ];
  await syncLedger(trx, userId, entries);
  const xp = entries.reduce((sum, entry) => sum + entry.xp, 0);
  await raiseTier(trx, userId, tierFor(xp, config.thresholds), now);
  return { today, since, config, xp, missions };
}

export const syncProgress = (userId: string, now = new Date()): Promise<void> => withUser(userId, async (trx) => { await applyProgress(trx, userId, now); });
