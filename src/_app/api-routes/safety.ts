import { overrideAlert } from "@server/safety";
import { withSession } from "./handler";
import { pathId } from "./path-id";

/** "Tetap jalankan sesi asli" (FR-SAF-07); bendera merah → 422. */
export const safetyOverridePOST = withSession(async (userId, request) => {
  await overrideAlert(userId, pathId(request, 4));
  return Response.json({ overridden: true });
});
