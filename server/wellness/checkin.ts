// Check-in pagi 1 tap (FR-DSB-05) dan jenis sakitnya (BR-SAF-05). Penilaian ulangnya: reevaluateSafety.
import { z } from "zod";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";

export const checkinSchema = z.object({ feeling: z.enum(["segar", "biasa", "pegal", "sakit"]), illness: z.enum(["berat", "pilek"]).nullable().default(null) }).refine(({ feeling, illness }) => illness === null || feeling === "sakit");
export type Checkin = z.infer<typeof checkinSchema>;

/** Berlaku untuk hari ini waktu lokal; tap ulang mengganti. Data dari intervals.icu tidak disentuh. */
export async function saveCheckin(userId: string, { feeling, illness }: Checkin, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    await trx.insertInto("wellness").values({ user_id: userId, date, feeling, illness }).onConflict((oc) => oc.columns(["user_id", "date"]).doUpdateSet({ feeling, illness })).execute();
  });
}
