import { overrideAlert } from "@server/safety";
import { redFlagSchema, reportRedFlag } from "@server/safety/red-flag";
import { withSession } from "./handler";
import { pathId } from "./path-id";

/** "Tetap jalankan sesi asli" (FR-SAF-07); bendera merah → 422. */
export const safetyOverridePOST = withSession(async (userId, request) => {
  await overrideAlert(userId, pathId(request, 4));
  return Response.json({ overridden: true });
});

/** Lapor gejala lewat tombol (BR-SAF-03): program langsung dikunci, AI tidak dipanggil. */
export const redFlagPOST = withSession(async (userId, request) => {
  await reportRedFlag(userId, redFlagSchema.parse(await request.json()));
  return Response.json({ locked: "bendera_merah" });
});
