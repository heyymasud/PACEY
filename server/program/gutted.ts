import type { Kysely } from "kysely";
import { asDate } from "../db/dates";
import type { DB } from "../db/types";
import { addDays } from "../time";
import { ACTIVE_STATUSES } from "../session/status";

/**
 * Sesi sisa minggu dibatalkan (kunci) dan belum diganti: harus disusun ulang. Dibaca dari data, jadi job susun ulang yang hilang tetap dikejar.
 * Hanya melihat besok dan seterusnya: susunan apa pun selalu mengisi hari-hari itu, sehingga penyusunan tidak berulang tanpa henti.
 */
export async function isWeekGutted(db: Kysely<DB>, userId: string, weekStart: string, today: string): Promise<boolean> {
  const rows = await db.selectFrom("session").select("status").distinct().where("user_id", "=", userId)
    .where("date", ">", asDate(today)).where("date", ">=", asDate(weekStart)).where("date", "<=", asDate(addDays(weekStart, 6)))
    // Hari event memang tidak berisi sesi.
    .where((eb) => eb.not(eb.exists(eb.selectFrom("event").select("event.id").where("event.user_id", "=", userId).where("event.status", "!=", "batal").whereRef("event.date", "=", "session.date")))).execute();
  return rows.some((row) => row.status === "dibatalkan") && !rows.some((row) => ACTIVE_STATUSES.includes(row.status));
}
