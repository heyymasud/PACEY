import { withUser } from "../db";
import { asDate } from "../db/dates";
import { checkPlacement } from "../rules/session-change";
import { assertChangeable, lockForChange, moveOptions, readContext } from "./context";
import { RuleViolationError, SessionStateError } from "./errors";

/** Geser ke hari lain di minggu yang sama; hari yang sudah berisi sesi bertukar tempat (FR-PRG-06, BR-PRG-07). */
export async function moveSession(userId: string, sessionId: string, date: string, now = new Date()): Promise<{ id: string; date: string }> {
  return withUser(userId, async (trx) => {
    await lockForChange(trx);
    const context = await readContext(trx, sessionId, now);
    assertChangeable(context);
    const { session, sessions, maxMinutes } = context;
    if (!moveOptions(context).some((option) => option.date === date)) throw new SessionStateError("Pilih hari lain yang tersisa di minggu yang sama.");
    const ridden = await trx.selectFrom("activity").select("id").where("is_cycling", "=", true).where("date_local", "=", asDate(date)).executeTakeFirst();
    if (ridden) throw new SessionStateError("Hari itu sudah ada ride. Pilih hari lain.");

    const changed = [{ ...session, date }, ...sessions.filter((other) => other.date === date).map((other) => ({ ...other, date: session.date }))];
    const unchanged = sessions.filter(({ id }) => !changed.some((other) => other.id === id));
    const violations = checkPlacement([...unchanged, ...changed], changed, maxMinutes);
    if (violations.length > 0) throw new RuleViolationError(violations);
    for (const moved of changed) {
      const from = sessions.find(({ id }) => id === moved.id)?.date ?? session.date;
      await trx.updateTable("session").set({ date: moved.date, original_date: moved.originalDate ?? from, status: "digeser", changed_by: "pengguna", updated_at: now }).where("id", "=", moved.id).execute();
    }
    return { id: sessionId, date };
  });
}
