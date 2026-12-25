import { reevaluateSafety } from "@server/daily";
import { getWebBoss } from "@server/jobs/web";
import { syncProgress } from "@server/progress";
import { loadToday } from "@server/today";
import { refreshWellnessOnOpen } from "@server/wellness";
import { checkinSchema, saveCheckin } from "@server/wellness/checkin";
import { runAfterResponse } from "./after-response";
import { withSession } from "./handler";

export const todayGET = withSession(async (userId) => {
  const today = await loadToday(userId);
  // Setelah jawaban terkirim: antrean yang lambat atau mati tidak menahan layar (NFR-PRF-02).
  if (today.connection === "terhubung") {
    runAfterResponse("wellness saat app dibuka gagal diantrekan", async () => refreshWellnessOnOpen(await getWebBoss(), userId));
  }
  return Response.json(today, { headers: { "cache-control": "no-store" } });
});

export const checkinPOST = withSession(async (userId, request) => {
  const checkin = checkinSchema.parse(await request.json());
  await saveCheckin(userId, checkin);
  await reevaluateSafety(userId, { notifyRaise: false }); // pengguna sedang melihat layarnya
  runAfterResponse("XP gagal dihitung", () => syncProgress(userId));
  return Response.json(checkin);
});
