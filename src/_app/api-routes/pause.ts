import { enqueueForUser, JOBS } from "@server/jobs";
import { getWebBoss } from "@server/jobs/web";
import { endPause, pauseSchema, startPause } from "@server/program/pause";
import { withSession } from "./handler";

export const pausePOST = withSession(async (userId, request) => {
  const { reason } = pauseSchema.parse(await request.json());
  await startPause(userId, reason);
  return Response.json({ paused: true });
});

/** Sisa minggu disusun ulang dengan beban diturunkan (BR-PRG-08). Job yang hilang dikejar tick. */
export const pauseResumePOST = withSession(async (userId) => {
  if (await endPause(userId)) await enqueueForUser(await getWebBoss(), JOBS.weeklyPlan, userId, `lanjut:${Date.now()}`, { replan: true });
  return Response.json({ paused: false });
});
