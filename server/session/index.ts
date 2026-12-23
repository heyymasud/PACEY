// Halaman sesi: detail, rencana fueling, pilihan geser, dan usulan yang menunggu (arsitektur § 8.2, FR-PRG-05).
import { withUser } from "../db";
import { readSessionFueling } from "../fueling";
import { readZones, selectSessions, toSessionView } from "../program/session-view";
import { isChangeable, moveOptions, readContext } from "./context";
import { SessionNotFoundError } from "./errors";
import { readPendingCard } from "./replace";

export async function loadSession(userId: string, sessionId: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const { locked_reason: locked } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
    if (locked) throw new SessionNotFoundError(); // BR-PRG-12: sesi tidak ditampilkan sebagai tugas
    const context = await readContext(trx, sessionId, now);
    const zones = await readZones(trx, context.today);
    const session = toSessionView(await selectSessions(trx).where("id", "=", sessionId).executeTakeFirstOrThrow(), zones);
    const canChange = isChangeable(context);
    return {
      session, hrEstimated: zones.estimated,
      fueling: session.kind === "istirahat" ? null : await readSessionFueling(trx, session),
      weather: { available: false }, // S6-02
      canChange,
      moveOptions: canChange ? moveOptions(context) : [],
      card: canChange ? await readPendingCard(trx, sessionId, now) : null,
    };
  });
}
