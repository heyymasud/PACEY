import { t } from "../i18n";
import type { Transaction } from "kysely";
import { getNumberConfig } from "../config";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readEventRides } from "../event/read";
import { mondayOf } from "../program/week";
import type { SessionKind } from "../rules/program";
import type { PlacedSession } from "../rules/session-change";
import { addDays } from "../time";
import { readEasedOriginals } from "./apply";
import { SessionNotFoundError, SessionStateError } from "./errors";
import { ACTIVE_STATUSES, OPEN_STATUSES } from "./status";

type ActiveSession = PlacedSession & { programWeekId: string; status: string; originalDate: string | null };

/** Minggu sesi ini ± 1 hari, supaya sesi berat berurutan di batas minggu ikut terlihat. */
export async function readContext(trx: Transaction<DB>, sessionId: string, now: Date) {
  const { date: today } = await readLocalClock(trx, now);
  const target = await trx.selectFrom("session").select(dateText("date").as("date")).where("id", "=", sessionId).where("status", "in", ACTIVE_STATUSES).executeTakeFirst();
  if (!target) throw new SessionNotFoundError();
  const monday = mondayOf(target.date);
  const rows = await trx.selectFrom("session").select(["id", dateText("date").as("date"), dateText("original_date").as("original_date"), "kind", "duration_min", "status", "program_week_id"])
    .where("status", "in", ACTIVE_STATUSES).where("date", ">=", asDate(addDays(monday, -1))).where("date", "<=", asDate(addDays(monday, 7))).orderBy("date").orderBy("id").execute();
  const sessions = rows.map((row): ActiveSession => ({
    id: row.id, date: row.date, originalDate: row.original_date, kind: row.kind as SessionKind, durationMin: row.duration_min, status: row.status, programWeekId: row.program_week_id,
  }));
  const session = sessions.find(({ id }) => id === sessionId);
  if (!session) throw new SessionNotFoundError();
  const events = await readEventRides(trx, addDays(monday, -1), addDays(monday, 7));
  /** `fixed` = yang ikut dihitung sebagai ride berat tetapi tidak bisa digeser: sesi asli yang sedang diringankan, dan event (BR-EVT-02). */
  return { today, monday, session, sessions, fixed: [...(await readEasedOriginals(trx, addDays(monday, -1), addDays(monday, 7))), ...events], eventDates: events.map(({ date }) => date) };
}

export type SessionContext = Awaited<ReturnType<typeof readContext>>;

/** Sudah gowes di tanggal itu. */
export const hasRidden = async (trx: Transaction<DB>, date: string) =>
  (await trx.selectFrom("activity").select("id").where("is_cycling", "=", true).where("date_local", "=", asDate(date)).limit(1).executeTakeFirst()) !== undefined;

/** Istirahat hasil penggantian (keselamatan, cuaca, atau pilihan pengguna): bukan hari kosong. */
export const readChosenRest = async (trx: Transaction<DB>, from: string) =>
  (await trx.selectFrom("session").select(dateText("date").as("date")).where("category", "=", "istirahat").where("status", "in", OPEN_STATUSES).where("replaces_session_id", "is not", null).where("date", ">=", asDate(from)).execute()).map(({ date }) => date);

export const isChangeable = ({ session, today }: Pick<SessionContext, "session" | "today">) => session.date >= today && session.status !== "selesai" && session.kind !== "istirahat";

/** Kartu yang dibuat lebih awal dari ini sudah tidak berlaku. */
export const oldestValidCard = async (now: Date) => new Date(now.getTime() - (await getNumberConfig("cht.card_ttl_h")) * 3_600_000);

/** Kunci baris atlet: geser, ganti, dan penyusunan ulang tidak berjalan bersamaan. */
export async function lockForChange(trx: Transaction<DB>): Promise<void> {
  const { locked_reason } = await trx.selectFrom("athlete").select("locked_reason").forUpdate().executeTakeFirstOrThrow();
  if (locked_reason !== null) throw new SessionStateError(t("Program sedang dikunci, jadi sesinya belum bisa diubah.")); // BR-PRG-12
}

export function assertChangeable(context: SessionContext): void {
  if (!isChangeable(context)) throw new SessionStateError(t("Sesi ini sudah lewat atau selesai, jadi tidak bisa diubah."));
}

/** Hari lain yang tersisa di minggu yang sama dan sesi yang akan bertukar tempat (BR-PRG-07). */
export function moveOptions({ session, sessions, eventDates, today, monday }: SessionContext) {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(monday, day)).filter((date) => date >= today && date !== session.date && !eventDates.includes(date))
    .flatMap((date) => {
      const onDate = sessions.filter((other) => other.date === date);
      return onDate.some(({ status }) => status === "selesai") ? [] : [{ date, swapKind: onDate[0]?.kind ?? null }];
    });
}
