// Peringatan keselamatan harian: data tubuh → mesin aturan → baris safety_alert → sesi hari ini (arsitektur § 3.3d, § 6.3; FR-SAF-01/02/07).
import type { Transaction } from "kysely";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { adjustForSafety } from "../rules/adjust";
import { freshnessPct } from "../rules/freshness";
import type { SessionKind } from "../rules/program";
import { type BodyDay, evaluateDay, type SafetyConfig, type SafetyEvaluation, type SafetyLevel } from "../rules/safety";
import { replaceSession, restoreOriginal, SAFETY_CAUSE, WEATHER_CAUSE } from "../session/apply";
import { hasRidden } from "../session/context";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "../session/errors";
import { OPEN_STATUSES } from "../session/status";
import { addDays } from "../time";

/** Cukup untuk "Istirahat lebih dari 7 hari" dan pengabaian berulang. */
const ALERT_DAYS = 14;
const RANK: Record<string, number> = { kuning: 1, oranye: 2, merah: 3 };

async function loadSafetyConfig(): Promise<SafetyConfig> {
  const [formPctMin, baselineDays, baselineMinDays, consecutiveDays, rhrDeltaBpm, sleepMinH, persistDays, seeDoctorAfterDays, symptomFreeDays, easingMaxDays] = await Promise.all([
    getNumberConfig("saf.form_pct_min"), getNumberConfig("saf.rhr_baseline_days"), getNumberConfig("saf.rhr_baseline_min_days"), getNumberConfig("saf.consecutive_days"), getNumberConfig("saf.rhr_delta_bpm"),
    getNumberConfig("saf.sleep_min_h"), getNumberConfig("saf.persist_days_orange"), getNumberConfig("saf.see_doctor_after_days"), getNumberConfig("saf.symptom_free_days"), getNumberConfig("saf.easing_max_days"),
  ]);
  return { formPctMin, baselineDays, baselineMinDays, consecutiveDays, rhrDeltaBpm, sleepMinH, persistDays, seeDoctorAfterDays, symptomFreeDays, easingMaxDays };
}

/** "Sakit" tanpa jawaban lanjutan dianggap berat. */
const toIllness = (feeling: string | null, illness: string | null): BodyDay["illness"] => (feeling !== "sakit" ? null : illness === "pilek" ? "pilek" : "berat");

export async function readEvaluation(trx: Transaction<DB>, date: string): Promise<SafetyEvaluation> {
  const config = await loadSafetyConfig();
  const oldest = addDays(date, -(config.baselineDays + config.consecutiveDays));
  const rows = await trx.selectFrom("wellness").select([dateText("date").as("date"), "sleep_s", "resting_hr", "feeling", "illness", "ctl", "atl"]).where("date", ">=", asDate(oldest)).where("date", "<=", asDate(date)).execute();
  const alerts = await trx.selectFrom("safety_alert").select([dateText("date").as("date"), "level", "signals"]).where("level", "!=", "merah").where("date", "<", asDate(date)).where("date", ">=", asDate(addDays(date, -ALERT_DAYS))).execute();
  const easyRides = await trx.selectFrom("activity as a").innerJoin("session as s", "s.id", "a.session_id").select("a.rpe").where("a.date_local", "=", asDate(addDays(date, -1))).where("s.category", "=", "santai").execute();
  // Rasa ride yang belum diisi = belum diketahui, bukan "tidak berat".
  const easyRideVeryHard = easyRides.some(({ rpe }) => rpe === "sangat_berat") || (easyRides.some(({ rpe }) => rpe === null) ? null : false);
  const rides = await trx.selectFrom("activity").select(dateText("date_local").as("date")).where("is_cycling", "=", true).where("date_local", ">=", asDate(oldest)).execute();
  const today = rows.find((row) => row.date === date);
  const toNumber = (value: string | null | undefined) => (value == null ? null : Number(value));
  return evaluateDay({
    date, config, alerts, rideDates: rides.map((ride) => ride.date), easyRideVeryHard, formPct: freshnessPct(toNumber(today?.ctl), toNumber(today?.atl)),
    days: rows.map((row) => ({ date: row.date, sleepH: row.sleep_s ? row.sleep_s / 3600 : null, restingHr: row.resting_hr, illness: toIllness(row.feeling, row.illness) })),
  });
}

/** Sesi hari ini yang belum dijalani, dan sesi aslinya bila sudah diganti karena keselamatan. Pengganti yang digeser ke hari lain sudah menjadi sesi biasa: aslinya tidak dihidupkan lagi. */
async function readSessionPair(trx: Transaction<DB>, date: string) {
  const active = await trx.selectFrom("session").select(["id", "kind", "duration_min", "cause", "changed_by", "replaces_session_id"]).where("date", "=", asDate(date)).where("status", "in", OPEN_STATUSES).orderBy("id", "desc").limit(1).executeTakeFirst();
  if (!active) return null;
  const original = active.cause === SAFETY_CAUSE && active.replaces_session_id
    ? await trx.selectFrom("session").select(["id", "kind", "duration_min"]).where("id", "=", active.replaces_session_id).where("date", "=", asDate(date)).executeTakeFirst() : undefined;
  return { active, original };
}

const toSized = (row: { kind: string; duration_min: number }) => ({ kind: row.kind as SessionKind, durationMin: row.duration_min });

/** Samakan sesi hari ini dengan peringatannya. Selalu dihitung dari sesi asli, jadi aman dijalankan berulang. */
async function reconcileSession(trx: Transaction<DB>, date: string, evaluation: SafetyEvaluation, now: Date): Promise<boolean> {
  const pair = await readSessionPair(trx, date);
  if (!pair) return false;
  const { active, original } = pair;
  const target = original ?? active;
  const to = adjustForSafety(toSized(target), evaluation, await getNumberConfig("saf.lighten_ratio"));
  if (original && to && to.kind === active.kind && to.durationMin === active.duration_min) return false;
  if (original) await restoreOriginal(trx, { id: active.id, replacesId: original.id }, now);
  if (to) await replaceSession(trx, target.id, to, { changedBy: "sistem", cause: SAFETY_CAUSE, now });
  return to !== null || original !== undefined;
}

/** Terkunci (BR-PRG-12) atau dijeda (BR-PRG-08): programnya tidak berjalan, jadi tidak ada yang disesuaikan. */
export async function isProgramStopped(trx: Transaction<DB>): Promise<boolean> {
  const { locked_reason } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
  return locked_reason !== null || (await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst()) !== undefined;
}

/** Pengganti yang disetujui pengguna di hari itu juga; bukan pindahan atau sesi yang digeser dari hari lain. */
async function isChosenToday(trx: Transaction<DB>, active: { changed_by: string | null; cause: string | null; replaces_session_id: string | null }, date: string): Promise<boolean> {
  if (active.changed_by !== "pengguna" || active.replaces_session_id === null || (active.cause !== null && active.cause !== WEATHER_CAUSE)) return false;
  return (await trx.selectFrom("session").select("id").where("id", "=", active.replaces_session_id).where("date", "=", asDate(date)).executeTakeFirst()) !== undefined;
}

/**
 * Nilai hari ini dan sesuaikan sesinya. Setelah pengguna gowes hari itu, peringatannya tetap dicatat (untuk hitungan hari berturut) tetapi sesinya tidak diubah.
 * Pengabaian tetap berlaku selama levelnya tidak naik dan tidak ada gejala sakit baru: yang diabaikan adalah tanda lelah, bukan sakitnya. Pemanggil memegang kunci baris atlet.
 */
export async function applySafety(trx: Transaction<DB>, userId: string, date: string, now: Date): Promise<{ raisedTo: SafetyLevel | null }> {
  if (await isProgramStopped(trx)) return { raisedTo: null };
  const ridden = await hasRidden(trx, date);
  const evaluation = await readEvaluation(trx, date);
  const previous = await trx.selectFrom("safety_alert").select(["id", "level", "signals", "overridden"]).where("date", "=", asDate(date)).where("level", "!=", "merah").executeTakeFirst();
  const { level } = evaluation;
  if (level === null) {
    if (previous) await trx.deleteFrom("safety_alert").where("id", "=", previous.id).execute();
    if (!ridden) await reconcileSession(trx, date, evaluation, now);
    return { raisedTo: null };
  }
  const isRaised = (RANK[level] ?? 0) > (RANK[previous?.level ?? ""] ?? 0);
  const isNewlyIll = (["sakit", "pilek"] as const).some((signal) => evaluation.signals.includes(signal) && !previous?.signals.includes(signal));
  const isNew = isRaised || isNewlyIll;
  const overridden = previous?.overridden === true && !isNew;
  const values = { level, signals: evaluation.signals, overridden };
  if (previous) await trx.updateTable("safety_alert").set(values).where("id", "=", previous.id).execute();
  else await trx.insertInto("safety_alert").values({ user_id: userId, date, ...values }).execute();
  if (ridden) return { raisedTo: null };
  // Pengganti yang dipilih pengguna setelah peringatan ini tidak diringankan sekali lagi.
  const pair = await readSessionPair(trx, date);
  if (!overridden && !(previous && !isNew && pair && (await isChosenToday(trx, pair.active, date)))) await reconcileSession(trx, date, evaluation, now);
  return { raisedTo: isRaised ? level : null };
}

/** "Tetap jalankan sesi asli" (FR-SAF-07, BR-SAF-04). */
export async function overrideAlert(userId: string, alertId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    await trx.selectFrom("athlete").select("user_id").forUpdate().execute();
    const alert = await trx.selectFrom("safety_alert").select(["level", "overridden", dateText("date").as("date")]).where("id", "=", alertId).executeTakeFirst();
    if (!alert) throw new SessionNotFoundError();
    if (alert.level === "merah") throw new RuleViolationError([{ rule: "BR-SAF-04", message: "Bendera merah tidak bisa diabaikan." }]);
    if (alert.overridden) return;
    const { date } = await readLocalClock(trx, now);
    if (alert.date !== date || (await isProgramStopped(trx)) || (await hasRidden(trx, date))) throw new SessionStateError("Peringatan ini sudah tidak berlaku. Muat ulang halaman.");
    const pair = await readSessionPair(trx, date);
    if (pair?.original) await restoreOriginal(trx, { id: pair.active.id, replacesId: pair.original.id }, now);
    await trx.updateTable("safety_alert").set({ overridden: true }).where("id", "=", alertId).execute();
  });
}

/** Peringatan untuk layar Hari ini. Bendera merah berlaku sampai ditutup izin dokter, level lain hanya untuk harinya. */
export async function readAlert(trx: Transaction<DB>, date: string) {
  const alerts = await trx.selectFrom("safety_alert").select(["id", "level", "signals", "overridden"]).where("resolved_at", "is", null).where((eb) => eb.or([eb("level", "=", "merah"), eb("date", "=", asDate(date))])).execute();
  const alert = alerts.sort((a, b) => (RANK[b.level] ?? 0) - (RANK[a.level] ?? 0))[0];
  if (!alert) return null;
  const pair = await readSessionPair(trx, date);
  const { count } = await trx.selectFrom("safety_alert").select((eb) => eb.fn.countAll<string>().as("count")).where("overridden", "=", true).where("date", ">", asDate(addDays(date, -ALERT_DAYS))).executeTakeFirstOrThrow();
  return {
    id: alert.id, level: alert.level, signals: alert.signals, overridden: alert.overridden,
    seeDoctor: alert.level === "oranye" && (await readEvaluation(trx, date)).seeDoctor,
    change: pair?.original ? { from: toSized(pair.original), to: toSized(pair.active) } : null,
    canOverride: alert.level !== "merah" && !alert.overridden && pair?.original !== undefined && !(await hasRidden(trx, date)),
    /** Berapa kali diabaikan dalam 14 hari, termasuk hari ini (EC-SAF-01). */
    overrides: Number(count),
  };
}
