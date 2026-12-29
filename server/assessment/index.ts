// Ride → sesi program → label kepatuhan (arsitektur § 2.2, § 6.3; BR-PRG-15, FR-DAT-09). Aturannya di server/rules/compliance.ts.
import { t } from "../i18n";
import type { Transaction } from "kysely";
import { getNumberConfig } from "../config";
import type { DB } from "../db/types";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import { loadProgramConfig } from "../config/program";
import { expireSessionCards, MISSED_CAUSE, replaceSession, SAFETY_CAUSE } from "../session/apply";
import { ACTIVE_STATUSES, OPEN_STATUSES } from "../session/status";
import { mondayOf } from "../program/week";
import { rest } from "../rules/session-change";
import { assessSession, type ComplianceThresholds, type PlanFacts, type RideFacts, type Rpe, RULES_VERSION } from "../rules/compliance";
import { type HrChart, type HrQuality, type HrSummary, readRecording, type Recording } from "../rules/hr-summary";
import { type Block, estimateLoad } from "../rules/program";

const OFFROAD = ["mtb", "gravel"];
const WRIST = "pergelangan";

async function loadThresholds(): Promise<ComplianceThresholds> {
  const [durationOkRatio, zoneOkRatio, spikeMaxS, spikeTotalMaxRatio, heatRelaxC, untrustedMaxRatio, overloadRatio] = await Promise.all([
    getNumberConfig("ins.duration_ok_ratio"), getNumberConfig("ins.zone_ok_ratio"), getNumberConfig("ins.spike_max_s"), getNumberConfig("ins.spike_total_max_ratio"),
    getNumberConfig("ins.heat_index_relax_c"), getNumberConfig("hr.dropout_ratio_max"), getNumberConfig("ins.overload_ratio"),
  ]);
  return { durationOkRatio, zoneOkRatio, spikeMaxS, spikeTotalMaxRatio, heatRelaxC, untrustedMaxRatio, overloadRatio };
}

export async function isWristSensor(trx: Transaction<DB>): Promise<boolean> {
  const device = await trx.selectFrom("device").select("hr_sensor").executeTakeFirst();
  return (device?.hr_sensor ?? WRIST) === WRIST;
}

export const isOffroadWrist = (rideKind: string | null, wrist: boolean) => wrist && rideKind !== null && OFFROAD.includes(rideKind);

/** Ringkasan yang tersimpan sebelum 005k belum punya `inTarget`. */
export const toHrSummary = (value: unknown): HrSummary | null => (value === null ? null : { inTarget: [], ...(value as Omit<HrSummary, "inTarget">) });

type RideHr = { hr_quality: string | null; hr_summary: unknown; ride_kind: string | null };

export const readChart = (value: unknown) => (value as { chart?: Partial<HrChart> } | null)?.chart;

/** Detaknya boleh ditampilkan, juga yang rekamannya rusak (BR-INS-06). Dinilai atau tidak adalah urusan compliance.ts. */
export const isHrShown = (ride: RideHr, wrist: boolean) => (ride.hr_quality === "ok" || ride.hr_quality === "rusak") && !isOffroadWrist(ride.ride_kind, wrist);

/** Kelengkapan rekaman yang rusak; null = rekamannya baik, atau detaknya tidak ditampilkan. */
export async function viewRecording(ride: RideHr, wrist: boolean): Promise<Recording | null> {
  const summary = toHrSummary(ride.hr_summary);
  if (ride.hr_quality !== "rusak" || !summary || !isHrShown(ride, wrist)) return null;
  return readRecording(summary, await getNumberConfig("hr.dropout_ratio_max"));
}

/** Grafik detak untuk layar, dengan celah di menit yang tidak terekam; null = belum ada, atau sensornya tidak bisa dipercaya (BR-INS-05). Tidak dikirim ke AI. */
export function viewHrChart(ride: RideHr, wrist: boolean): HrChart | null {
  if (!isHrShown(ride, wrist)) return null;
  const chart = readChart(ride.hr_summary) as HrChart | undefined;
  return chart && chart.perMinute.some((bpm, i) => bpm !== null && chart.perMinute[i + 1] != null) ? chart : null; // tanpa dua menit berurutan tidak ada garis
}

/** Harinya belum selesai dan waktunya belum terpenuhi: labelnya belum ditampilkan, karena ride berikutnya masih dihitung. */
export const isSoFar = ({ date, today, isDurationOk }: { date: string; today: string; isDurationOk: boolean }) => date === today && !isDurationOk;

type RideDay = { date: string; sessionId: string | null; isCycling: boolean };

/**
 * Sesi di tanggal ride itu, atau null = ride bebas. Ride yang sudah terpasang tetap di sesinya saat dihitung ulang;
 * ride yang datang setelah minggu programnya lewat menjadi ride bebas (EC-DAT-05). Sesi yang sempat ditandai terlewat tetap cocok.
 */
export async function findRideSession(trx: Transaction<DB>, { date, sessionId, isCycling }: RideDay, now: Date) {
  if (!isCycling) return null;
  const session = await trx.selectFrom("session").select(["id", "zone_target"]).where("date", "=", asDate(date)).where("category", "!=", "istirahat")
    .where("status", "in", [...ACTIVE_STATUSES, "terlewat"]).orderBy("id", "desc").limit(1).executeTakeFirst();
  if (!session || session.id === sessionId) return session ?? null;
  const { date: today } = await readLocalClock(trx, now);
  return date >= mondayOf(today) ? session : null;
}

async function readRideFacts(trx: Transaction<DB>, sessionId: string): Promise<RideFacts[]> {
  const wrist = await isWristSensor(trx);
  const rows = await trx.selectFrom("activity").select(["moving_time_s", "hr_quality", "hr_summary", "ride_kind", "rpe", "heat_index_c", "load"]).where("session_id", "=", sessionId).orderBy("start_at").execute();
  return rows.map((row) => ({
    movingS: row.moving_time_s, hrQuality: row.hr_quality as HrQuality | null, hr: toHrSummary(row.hr_summary), offroadWrist: isOffroadWrist(row.ride_kind, wrist),
    rpe: row.rpe as Rpe | null, heatIndexC: row.heat_index_c === null ? null : Number(row.heat_index_c), load: row.load === null ? null : Number(row.load),
  }));
}

/** Ride-nya ternyata ada, hanya terlambat masuk: sesi pindahannya (atau yang menggantikannya) tidak perlu dan hari istirahat yang ditempatinya kembali. */
async function cancelMakeup(trx: Transaction<DB>, sessionId: string, now: Date): Promise<void> {
  const readNext = (id: string) => trx.selectFrom("session").select(["id", "status", "cause", "category", "program_week_id", dateText("date").as("date")]).where("replaces_session_id", "=", id).orderBy("id", "desc").limit(1).executeTakeFirst();
  const first = await readNext(sessionId);
  if (first?.cause !== MISSED_CAUSE) return;
  let makeup = first;
  for (let next = await readNext(makeup.id); next && next.status !== "dibatalkan"; next = await readNext(makeup.id)) makeup = next;
  // Istirahat pilihan pengguna dibiarkan; istirahat karena keselamatan ikut dibatalkan supaya pindahannya tidak hidup lagi.
  if (!OPEN_STATUSES.includes(makeup.status) || (makeup.category === "istirahat" && makeup.cause !== SAFETY_CAUSE)) return;
  await trx.updateTable("session").set({ status: "dibatalkan", updated_at: now }).where("id", "=", makeup.id).execute();
  await expireSessionCards(trx, makeup.id);
  const restored = await trx.updateTable("session").set({ status: "terjadwal", updated_at: now }).where("program_week_id", "=", makeup.program_week_id).where("date", "=", asDate(makeup.date)).where("category", "=", "istirahat").where("status", "=", "diganti").executeTakeFirst();
  // Pindahannya sempat digeser pengguna: harinya tidak punya istirahat asli, jadi dibuatkan supaya minggunya tetap utuh.
  if (Number(restored.numUpdatedRows) === 0) await replaceSession(trx, makeup.id, rest(t("Ride yang sempat terlewat ternyata sudah masuk, jadi sesi pindahan ini tidak perlu.")), { changedBy: "sistem", now });
}

/** Nilai ulang satu sesi dari semua ride-nya, dan ulasan ride-ride itu ditulis ulang karena faktanya berubah. Tanpa ride lagi (dihapus atau bukan sepeda) → penilaian dicabut dan sesinya kembali terbuka. */
export async function assessDay(trx: Transaction<DB>, userId: string, sessionId: string, now = new Date()): Promise<void> {
  const rides = await readRideFacts(trx, sessionId);
  if (rides.length === 0) {
    await trx.deleteFrom("session_assessment").where("session_id", "=", sessionId).execute();
    await trx.updateTable("session").set((eb) => ({ status: eb.case().when("original_date", "is", null).then("terjadwal").else("digeser").end(), updated_at: now }))
      .where("id", "=", sessionId).where("status", "=", "selesai").execute();
    return;
  }
  const session = await trx.selectFrom("session").select(["duration_min", "category", "zone_target", "blocks"]).where("id", "=", sessionId).executeTakeFirstOrThrow();
  const { loadPerHour } = await loadProgramConfig();
  const blocks = session.blocks as unknown as Block[];
  const plan: PlanFacts = {
    durationMin: session.duration_min, category: session.category as PlanFacts["category"], zoneTarget: session.zone_target ?? 2, blocks,
    load: estimateLoad({ durationMin: session.duration_min, zoneTarget: session.zone_target, blocks }, loadPerHour),
  };
  const { label, durationRatio, zoneRatio, flags } = assessSession(plan, rides, await loadThresholds());
  const facts = rides.map(({ hr, ...ride }) => ({ ...ride, zoneS: hr?.zoneS ?? [] }));
  const values = { label, duration_ratio: durationRatio, zone_ratio: zoneRatio, flags, computed: JSON.stringify({ plan, rides: facts }), rules_version: RULES_VERSION };
  await trx.insertInto("session_assessment").values({ user_id: userId, session_id: sessionId, ...values }).onConflict((oc) => oc.column("session_id").doUpdateSet(values)).execute();
  await cancelMakeup(trx, sessionId, now);
  await trx.updateTable("session").set({ status: "selesai", updated_at: now }).where("id", "=", sessionId).where("status", "!=", "selesai").execute();
  await trx.updateTable("insight").set(rewrite()).where("activity_id", "in", trx.selectFrom("activity").select("id").where("session_id", "=", sessionId)).execute();
}

const rewrite = () => ({ status: "pending", updated_at: new Date() });

/** Ulasan ride itu ditulis ulang; ride lain di sesinya diurus assessDay. */
export async function markInsightPending(trx: Transaction<DB>, activityId: string): Promise<void> {
  await trx.updateTable("insight").set(rewrite()).where("activity_id", "=", activityId).execute();
}

/** Pasangkan ride ke sesinya lalu nilai; sesi yang ditinggalkan ikut dinilai ulang. Pemanggil memegang kunci baris atlet. */
export async function linkRide(trx: Transaction<DB>, userId: string, activityId: string, now: Date): Promise<void> {
  const ride = await trx.selectFrom("activity").select([dateText("date_local").as("date"), "session_id", "is_cycling", "start_at"]).where("id", "=", activityId).executeTakeFirstOrThrow();
  const session = await findRideSession(trx, { date: ride.date, sessionId: ride.session_id, isCycling: ride.is_cycling }, now);
  await trx.updateTable("activity").set({ session_id: session?.id ?? null }).where("id", "=", activityId).execute();
  if (ride.session_id && ride.session_id !== session?.id) await assessDay(trx, userId, ride.session_id, now);
  if (session) await assessDay(trx, userId, session.id, now);
  if (!ride.is_cycling) {
    await trx.deleteFrom("insight").where("activity_id", "=", activityId).execute();
    return;
  }

  // Ulasan AI hanya untuk ride sejak akun terhubung; riwayat lama tampil dengan kalimat bawaan.
  const connection = await trx.selectFrom("connection").select("connected_at").executeTakeFirst();
  if (connection?.connected_at && ride.start_at >= connection.connected_at) {
    await trx.insertInto("insight").values({ user_id: userId, activity_id: activityId, sections: "{}", status: "pending" }).onConflict((oc) => oc.column("activity_id").doNothing()).execute();
  }
  await markInsightPending(trx, activityId);
}
