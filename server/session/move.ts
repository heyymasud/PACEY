import type { Transaction } from "kysely";
import { withUser } from "../db";
import type { DB } from "../db/types";
import { checkPlacement } from "../rules/session-change";
import { readAlert, readEvaluation } from "../safety";
import { expireSessionCards } from "./apply";
import { assertChangeable, hasRidden, lockForChange, moveOptions, readContext, type SessionContext } from "./context";
import { RuleViolationError, SessionStateError } from "./errors";

/** Pindahkan sesi; sesi yang sudah ada di hari tujuan bertukar tempat (BR-PRG-07). Usulan yang menunggu untuk sesi itu tidak berlaku lagi. */
export async function applyMove(trx: Transaction<DB>, { session, sessions, eased }: SessionContext, date: string, now: Date): Promise<void> {
  const changed = [{ ...session, date }, ...sessions.filter((other) => other.date === date).map((other) => ({ ...other, date: session.date }))];
  const unchanged = sessions.filter(({ id }) => !changed.some((other) => other.id === id));
  const violations = checkPlacement([...unchanged, ...changed, ...eased.filter(({ replacementId }) => !changed.some(({ id }) => id === replacementId))]);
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
  throw new RuleViolationError([{ rule: "BR-SAF-01", message: "Hari ini ada peringatan untuk badanmu, jadi belum bisa menerima sesi lain. Pilih hari lain." }]);
}

/** Geser ke hari lain di minggu yang sama; hari yang sudah berisi sesi bertukar tempat (FR-PRG-06, BR-PRG-07). */
export async function moveSession(userId: string, sessionId: string, date: string, now = new Date()): Promise<{ id: string; date: string }> {
  return withUser(userId, async (trx) => {
    await lockForChange(trx);
    const context = await readContext(trx, sessionId, now);
    assertChangeable(context);
    if (!moveOptions(context).some((option) => option.date === date)) throw new SessionStateError("Pilih hari lain yang tersisa di minggu yang sama.");
    if (await hasRidden(trx, date)) throw new SessionStateError("Hari itu sudah ada ride. Pilih hari lain.");
    await assertNoAlertToday(trx, context, date);
    await applyMove(trx, context, date, now);
    return { id: sessionId, date };
  });
}
