import { reevaluateSafety } from "@server/daily";
import { causeSchema, loadInsight, rideBikeSchema, rpeSchema, saveCause, saveRideBike, saveRpe } from "@server/insight";
import { enqueuePendingInsights } from "@server/insight/write";
import { getWebBoss } from "@server/jobs/web";
import { syncProgress } from "@server/progress";
import { runAfterResponse } from "./after-response";
import { withSession } from "./handler";
import { pathId } from "./path-id";

export const insightGET = withSession(async (userId, request) => Response.json(await loadInsight(userId, pathId(request)), { headers: { "cache-control": "no-store" } }));

/** Jawabannya isi halaman yang baru, jadi labelnya langsung berubah tanpa memuat ulang. */
export const insightRpePOST = withSession(async (userId, request) => {
  const { rpe } = rpeSchema.parse(await request.json());
  const activityId = pathId(request);
  await saveRpe(userId, activityId, rpe);
  await reevaluateSafety(userId, { notifyRaise: false }); // "sangat berat" di sesi santai adalah tanda lelah (BR-SAF-01)
  runAfterResponse("XP gagal dihitung", () => syncProgress(userId));
  runAfterResponse("ulasan ride gagal diantrekan", async () => enqueuePendingInsights(await getWebBoss(), userId));
  return Response.json(await loadInsight(userId, activityId));
});

/** Jawaban "Yang bikin berat apa?" (FR-INS-04). */
export const insightCausePOST = withSession(async (userId, request) => {
  const { cause } = causeSchema.parse(await request.json());
  await saveCause(userId, pathId(request), cause);
  return Response.json(await loadInsight(userId, pathId(request)));
});

/** Mengganti sepeda ride ini. */
export const insightBikePOST = withSession(async (userId, request) => {
  const { bikeId } = rideBikeSchema.parse(await request.json());
  await saveRideBike(userId, pathId(request), bikeId);
  return Response.json(await loadInsight(userId, pathId(request)));
});
