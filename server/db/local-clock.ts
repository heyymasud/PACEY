import type { Transaction } from "kysely";
import { type LocalClock, localClock } from "../time";
import type { DB } from "./types";

/** Jam lokal pengguna yang sedang aktif di transaksi withUser(). */
export async function readLocalClock(trx: Transaction<DB>, now: Date): Promise<LocalClock & { timezone: string }> {
  const { timezone } = await trx.selectFrom("athlete").select("timezone").executeTakeFirstOrThrow();
  return { ...localClock(now, timezone), timezone };
}
