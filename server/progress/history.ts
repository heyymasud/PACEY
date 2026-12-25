// Riwayat dari DB → bahan XP, misi, dan lencana (FR-GAM-06). Dihitung sejak sesi pertama program; ride impor yang lebih lama tidak ikut.
import { sql, type Transaction } from "kysely";
import { isSoFar } from "../assessment";
import { getNumberConfig } from "../config";
import { loadFreeRideRule, loadProgramConfig } from "../config/program";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { readEventsBetween } from "../event/read";
import { mondayOf } from "../program/week";
import { isHardFreeRide } from "../rules/adjust";
import { type Block, estimateLoad } from "../rules/program";
import type { History, SessionFact } from "../rules/xp";
import { MISSED_CAUSE } from "../session/apply";
import { ACTIVE_STATUSES, OPEN_STATUSES } from "../session/status";

/** Tanggal sesi pertama; null = belum ada program. */
export async function readSince(trx: Transaction<DB>): Promise<string | null> {
  return (await trx.selectFrom("session").select(sql<string | null>`min(date)::text`.as("date")).executeTakeFirst())?.date ?? null;
}

const COUNTED_STATUSES = [...ACTIVE_STATUSES, "terlewat"];

export async function readHistory(trx: Transaction<DB>, since: string, today: string): Promise<History> {
  const [okRatio, { loadPerHour }, hardRule] = await Promise.all([getNumberConfig("ins.duration_ok_ratio"), loadProgramConfig(), loadFreeRideRule()]);
  // Sesi `dibatalkan` hanya dibaca untuk tahu harinya; `diganti` hanya dibaca untuk beban sesi berat minggu itu: ride berat yang meringankan sesinya tetap ride berat.
  const rows = await trx.selectFrom("session as s").leftJoin("session_assessment as a", "a.session_id", "s.id")
    .select(["s.id", dateText("s.date").as("date"), "s.category", "s.status", "s.cause", "s.changed_by", "s.replaces_session_id", "s.duration_min", "s.zone_target", "s.blocks", "a.label", "a.duration_ratio"])
    .select((eb) => eb.exists(eb.selectFrom("activity as r").select("r.id").whereRef("r.session_id", "=", "s.id").where("r.rpe", "is not", null)).as("has_feel")).execute();
  // Sesi terlewat yang sudah dibuat ulang di hari lain tidak dihitung dua kali.
  const repeated = new Set(rows.filter(({ cause, status }) => cause === MISSED_CAUSE && status !== "dibatalkan").map((row) => row.replaces_session_id));
  const sessions = rows.filter(({ id, status }) => COUNTED_STATUSES.includes(status) && !(status === "terlewat" && repeated.has(id))).map((row): SessionFact => {
    const isDurationOk = Number(row.duration_ratio) >= okRatio;
    return {
      id: row.id, date: row.date, kind: row.category === "istirahat" ? "istirahat" : "ride", minutes: row.duration_min, isDurationOk, hasFeel: Boolean(row.has_feel),
      label: row.status === "selesai" && !isSoFar({ date: row.date, today, isDurationOk }) ? (row.label as SessionFact["label"]) : null,
      isSkipped: row.category === "istirahat" && OPEN_STATUSES.includes(row.status) && row.changed_by === "pengguna" && row.replaces_session_id !== null && row.cause === null,
    };
  });
  const covered = new Set(sessions.map(({ date }) => date));
  const dropped = rows.filter(({ status, category, date }) => status === "dibatalkan" && category !== "istirahat" && !covered.has(date)).map(({ date }) => date);
  const hardLoads = Map.groupBy(rows.filter(({ category, status }) => category === "berat" && status !== "dibatalkan"), ({ date }) => mondayOf(date));
  const rides = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "session_id", "load", "hr_quality", "distance_m", "elevation_m", sql<{ zoneS?: number[] } | null>`hr_summary - 'chart'`.as("hr")])
    .where("is_cycling", "=", true).where("processed_at", "is not", null).where("date_local", ">=", asDate(since)).execute();
  const checkins = await trx.selectFrom("wellness").select(dateText("date").as("date")).where("feeling", "is not", null).where("date", ">=", asDate(since)).execute();
  const events = await readEventsBetween(trx, since, today);
  return {
    today, sessions, dropped, events: events.map(({ date, distanceKm }) => ({ date, km: distanceKm })), checkins: checkins.map(({ date }) => date),
    rides: rides.map((ride) => {
      const loads = (hardLoads.get(mondayOf(ride.date)) ?? []).map((row) => estimateLoad({ durationMin: row.duration_min, zoneTarget: row.zone_target, blocks: row.blocks as unknown as Block[] }, loadPerHour));
      const zoneS = ride.hr_quality === "ok" ? (ride.hr?.zoneS ?? []) : [];
      const zone3PlusMin = zoneS.slice(2).reduce((sum, seconds) => sum + seconds, 0) / 60;
      const isFree = ride.session_id === null;
      return { date: ride.date, isFree, isHard: isFree && isHardFreeRide({ load: ride.load === null ? null : Number(ride.load), zone3PlusMin }, loads, hardRule), km: Number(ride.distance_m ?? 0) / 1000, climbM: Number(ride.elevation_m ?? 0) };
    }),
  };
}
