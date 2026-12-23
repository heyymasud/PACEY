import { REPLACE_REASONS } from "@server/rules/session-change";
import { loadSession } from "@server/session";
import { moveSession } from "@server/session/move";
import { decideCard } from "@server/session/cards";
import { requestReplacement } from "@server/session/replace";
import { z } from "zod";
import { withSession } from "./handler";
import { enqueueReplan } from "./pause";
import { pathId } from "./path-id";

const moveSchema = z.object({ date: z.iso.date() });
const replaceSchema = z.object({ reason: z.enum(REPLACE_REASONS) });
const decideSchema = z.object({ decision: z.enum(["accept", "reject"]) });

export const sessionGET = withSession(async (userId, request) => Response.json(await loadSession(userId, pathId(request)), { headers: { "cache-control": "no-store" } }));

export const sessionMovePOST = withSession(async (userId, request) => {
  const { date } = moveSchema.parse(await request.json());
  return Response.json({ session: await moveSession(userId, pathId(request), date) });
});

export const sessionReplacePOST = withSession(async (userId, request) => {
  const { reason } = replaceSchema.parse(await request.json());
  return Response.json({ card: await requestReplacement(userId, pathId(request), reason) });
});

export const actionCardDecidePOST = withSession(async (userId, request) => {
  const { decision } = decideSchema.parse(await request.json());
  const outcome = await decideCard(userId, pathId(request), decision);
  if (outcome.status === "accepted" && outcome.resumed) await enqueueReplan(userId);
  return Response.json(outcome);
});
