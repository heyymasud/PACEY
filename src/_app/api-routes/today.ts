import { getWebBoss } from "@server/jobs/web";
import { logger } from "@server/logger";
import { loadToday } from "@server/today";
import { refreshWellnessOnOpen } from "@server/wellness";
import { checkinSchema, saveCheckin } from "@server/wellness/checkin";
import { after } from "next/server";
import { withSession } from "./handler";

export const todayGET = withSession(async (userId) => {
  const today = await loadToday(userId);
  // Setelah jawaban terkirim: antrean yang lambat atau mati tidak menahan layar (NFR-PRF-02).
  if (today.connection === "terhubung") {
    after(async () => {
      try {
        await refreshWellnessOnOpen(await getWebBoss(), userId);
      } catch (err) {
        logger.error({ err }, "wellness saat app dibuka gagal diantrekan");
      }
    });
  }
  return Response.json(today, { headers: { "cache-control": "no-store" } });
});

export const checkinPOST = withSession(async (userId, request) => {
  const { feeling } = checkinSchema.parse(await request.json());
  await saveCheckin(userId, feeling);
  return Response.json({ feeling });
});
