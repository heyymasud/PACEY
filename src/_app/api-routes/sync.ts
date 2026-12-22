import { getWebBoss } from "@server/jobs/web";
import { requestManualSync } from "@server/sync/manual";
import { apiError, withSession } from "./handler";

export const syncPOST = withSession(async (userId) => {
  const result = await requestManualSync(await getWebBoss(), userId);
  if (result.queued) return Response.json({ queued: true }, { status: 202 });
  if (result.code === "SYNC_COOLDOWN") return apiError(429, result.code, "Baru saja disinkronkan. Tunggu sebentar.", { retryAfterS: result.retryAfterS });
  return apiError(429, result.code, "Batas sinkronisasi hari ini tercapai, coba besok.");
});
