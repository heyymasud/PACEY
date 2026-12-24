import type { Transaction } from "kysely";
import type { DB } from "../db/types";
import { atLocalTime } from "../time";
import { readRideStart } from "../weather";
import { hasRidden, readChosenRest, readContext } from "./context";
import { findMoveDates, readFreeDays } from "./move";
import { OPEN_STATUSES } from "./status";

type TodaySession = { id: string; kind: string; status: string; durationMin: number; rideTime: string | null };

/**
 * Jam sesi hari ini sudah selesai, tetapi belum ada ride yang masuk: tawarkan mengambil data atau memindahkan sesinya.
 * `moveTo` = hari kosong terdekat minggu ini: yang dicentang di jadwal dulu, lalu hari lain (jadwal tidak menahan geser oleh pengguna, BR-PRG-07).
 * Istirahat karena keselamatan, cuaca, atau pilihan pengguna tidak ditawarkan. Hari berisi sesi tidak ditawarkan: bertukar menaruh sesi lain di hari ini, yang jamnya sudah lewat.
 */
export async function readAfterRide(trx: Transaction<DB>, session: TodaySession | undefined, { date, timezone, now }: { date: string; timezone: string; now: Date }): Promise<{ moveTo: string | null } | null> {
  if (!session || session.kind === "istirahat" || !OPEN_STATUSES.some((status) => status === session.status)) return null;
  const endMin = (await readRideStart(trx, session.rideTime)) + session.durationMin;
  if (atLocalTime(date, endMin, timezone) >= now || (await hasRidden(trx, date))) return null;
  const context = await readContext(trx, session.id, now);
  const allowed = await findMoveDates(trx, context);
  const chosenRest = await readChosenRest(trx, date);
  const isEmpty = (day: string) => !chosenRest.includes(day) && !context.sessions.some((other) => other.date === day && other.kind !== "istirahat");
  return { moveTo: (await readFreeDays(trx, context)).find((day) => allowed.includes(day)) ?? allowed.find(isEmpty) ?? null };
}
