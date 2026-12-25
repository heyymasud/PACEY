import { sql, type Transaction } from "kysely";
import { asDate } from "../db/dates";
import type { DB } from "../db/types";
import { addDays } from "../time";

/** Kecepatan biasanya dibaca dari ride sejauh ini. */
const USUAL_DAYS = 56;

export async function readUsualKmh(trx: Transaction<DB>, today: string): Promise<number | null> {
  const row = await trx.selectFrom("activity").select(sql<number | null>`percentile_cont(0.5) within group (order by avg_speed_ms::float8) * 3.6`.as("kmh"))
    .where("is_cycling", "=", true).where("avg_speed_ms", ">", "0").where("date_local", ">", asDate(addDays(today, -USUAL_DAYS))).executeTakeFirst();
  return row?.kmh ?? null;
}
