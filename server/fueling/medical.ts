import type { Transaction } from "kysely";
import type { DB } from "../db/types";

/** Skrining terbaru yang menentukan (BR-FUE-06). */
export async function readMedical(trx: Transaction<DB>): Promise<boolean> {
  const screening = await trx.selectFrom("screening").select("has_medical_condition").orderBy("id", "desc").limit(1).executeTakeFirst();
  return screening?.has_medical_condition ?? false;
}
