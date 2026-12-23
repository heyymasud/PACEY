// Check-in pagi 1 tap (FR-DSB-05). Evaluasi keselamatan dari check-in ditambahkan di S6-03/S6-06.
import { z } from "zod";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";

export const checkinSchema = z.object({ feeling: z.enum(["segar", "biasa", "pegal", "sakit"]) });
export type Feeling = z.infer<typeof checkinSchema>["feeling"];

/** Berlaku untuk hari ini waktu lokal; tap ulang mengganti. Data dari intervals.icu tidak disentuh. */
export async function saveCheckin(userId: string, feeling: Feeling, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    await trx.insertInto("wellness").values({ user_id: userId, date, feeling }).onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet({ feeling })).execute();
  });
}
