import { t } from "../i18n";
import { sql, type Transaction } from "kysely";
import { withUser } from "../db";
import { asDate } from "../db/dates";
import type { DB } from "../db/types";
import { weekdayOf } from "../program/week";
import { checkPlacement } from "../rules/session-change";
import { readAlert, readEvaluation } from "../safety";
import { addDays } from "../time";
import { expireSessionCards } from "./apply";
import { assertChangeable, hasRidden, lockForChange, moveOptions, readChosenRest, readContext, type SessionContext } from "./context";
import { RuleViolationError, SessionStateError } from "./errors";

/** Susunan setelah sesi pindah; sesi yang sudah ada di hari tujuan bertukar tempat (BR-PRG-07). */
function planMove({ session, sessions, fixed }: SessionContext, date: string) {
  const changed = [{ ...session, date }, ...sessions.filter((other) => other.date === date).map((other) => ({ ...other, date: session.date }))];
  const unchanged = sessions.filter(({ id }) => !changed.some((other) => other.id === id));
  return { changed, violations: checkPlacement([...unchanged, ...changed, ...fixed.filter(({ replacementId }) => !changed.some(({ id }) => id === replacementId))]) };
}

/** Pindahkan sesi. Usulan yang menunggu untuk sesi itu tidak berlaku lagi. */
export async function applyMove(trx: Transaction<DB>, context: SessionContext, date: string, now: Date): Promise<void> {
  const { session, sessions } = context;
  const { changed, violations } = planMove(context, date);
  if (violations.length > 0) throw new RuleViolationError(violations);
  for (const moved of changed) {
    const from = sessions.find(({ id }) => id === moved.id)?.date ?? session.date;
    // Jam khusus dari usulan cuaca hanya berlaku untuk hari asalnya.
    await trx.updateTable("session").set({ date: moved.date, original_date: moved.originalDate ?? from, ride_time: null, status: "digeser", changed_by: "pengguna", updated_at: now }).where("id", "=", moved.id).execute();
    await expireSessionCards(trx, moved.id);
  }
}

/** Hari dengan peringatan yang tidak diabaikan tidak menerima sesi lain, juga lewat tukar hari (keputusan pemilik 2026-12-23). */
async function assertNoAlertToday(trx: Transaction<DB>, { session, sessions, today }: SessionContext, date: string): Promise<void> {
  const isRideComingIn = date === today ? session.kind !== "istirahat" : session.date === today && sessions.some((other) => other.date === date && other.kind !== "istirahat");
  if (!isRideComingIn || (await readEvaluation(trx, today)).level === null || (await readAlert(trx, today))?.overridden) return;
  throw new RuleViolationError([{ rule: "BR-SAF-01", message: t("Hari ini ada peringatan untuk badanmu, jadi belum bisa menerima sesi lain. Pilih hari lain.") }]);
}

/** Semua syarat geser, tanpa mengubah apa pun. Dipakai tombol Geser, usulan chat, dan saat usulannya disetujui. */
export async function assertCanMove(trx: Transaction<DB>, context: SessionContext, date: string): Promise<void> {
  assertChangeable(context);
  if (!moveOptions(context).some((option) => option.date === date)) throw new SessionStateError(t("Pilih hari lain yang tersisa di minggu yang sama."));
  if (await hasRidden(trx, date)) throw new SessionStateError(t("Hari itu sudah ada ride. Pilih hari lain."));
  await assertNoAlertToday(trx, context, date);
  const { violations } = planMove(context, date);
  if (violations.length > 0) throw new RuleViolationError(violations);
}

/** Hari kosong lain di minggu itu yang lolos BR-PRG-02 dan BR-PRG-09. */
export async function readFreeDays(trx: Transaction<DB>, { session, sessions, fixed, eventDates, today, monday }: SessionContext): Promise<string[]> {
  const schedule = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
  const ridden = await trx.selectFrom("activity").select(sql<string>`date_local::text`.as("date")).where("is_cycling", "=", true).where("date_local", ">=", asDate(monday)).execute();
  const chosenRest = await readChosenRest(trx, today);
  const others = [...sessions.filter(({ id }) => id !== session.id), ...fixed.filter(({ replacementId }) => replacementId !== session.id)];
  return [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(monday, day)).filter((date) => {
    const day = schedule[weekdayOf(date)];
    return date > today && date !== session.date && !eventDates.includes(date) && day?.available === true && day.max_minutes >= session.durationMin && !chosenRest.includes(date) && !ridden.some((ride) => ride.date === date)
      && !others.some((other) => other.date === date && other.kind !== "istirahat") && checkPlacement([...others, { ...session, date }]).length === 0;
  });
}

/** Hari yang lolos semua syarat geser. */
export async function findMoveDates(trx: Transaction<DB>, context: SessionContext): Promise<string[]> {
  const dates: string[] = [];
  for (const { date } of moveOptions(context)) {
    try {
      await assertCanMove(trx, context, date);
      dates.push(date);
    } catch (error) {
      if (!(error instanceof RuleViolationError || error instanceof SessionStateError)) throw error;
    }
  }
  return dates;
}

/** Geser ke hari lain di minggu yang sama; hari yang sudah berisi sesi bertukar tempat (FR-PRG-06, BR-PRG-07). */
export async function moveSession(userId: string, sessionId: string, date: string, now = new Date()): Promise<{ id: string; date: string }> {
  return withUser(userId, async (trx) => {
    await lockForChange(trx);
    const context = await readContext(trx, sessionId, now);
    await assertCanMove(trx, context, date);
    await applyMove(trx, context, date, now);
    return { id: sessionId, date };
  });
}
