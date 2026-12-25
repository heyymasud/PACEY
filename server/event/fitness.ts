import type { Transaction } from "kysely";
import { asDate } from "../db/dates";
import type { DB } from "../db/types";
import { addDays } from "../time";

/** CTL lebih tua dari ini tidak menggambarkan kondisi sekarang (koneksi putus): dianggap tidak ada. */
const CTL_MAX_AGE_DAYS = 14;

export async function readCtl(trx: Transaction<DB>, today: string): Promise<number | null> {
  const row = await trx.selectFrom("wellness").select("ctl").where("ctl", "is not", null)
    .where("date", "<=", asDate(today)).where("date", ">", asDate(addDays(today, -CTL_MAX_AGE_DAYS))).orderBy("date", "desc").limit(1).executeTakeFirst();
  return row?.ctl == null ? null : Number(row.ctl);
}
