import { cancelEvent, createEvent, type EventChange, readRouteFile, setSafeFinish, updateEvent } from "@server/event";
import { eventSchema } from "@server/event/schema";
import { listEvents, loadEvent } from "@server/event/view";
import { z } from "zod";
import { withSession } from "./handler";
import { pathId } from "./path-id";
import { enqueueReplan } from "./pause";
import { readUploadedFile } from "./upload";

const NO_STORE = { headers: { "cache-control": "no-store" } };
const safeFinishSchema = z.object({ safeFinish: z.boolean() });

async function respond(userId: string, { id, replan }: EventChange): Promise<Response> {
  if (replan) await enqueueReplan(userId);
  return Response.json({ id, replan });
}

export const eventsGET = withSession(async (userId) => Response.json(await listEvents(userId), NO_STORE));
export const eventsPOST = withSession(async (userId, request) => respond(userId, await createEvent(userId, eventSchema.parse(await request.json()))));
export const eventGET = withSession(async (userId, request) => Response.json(await loadEvent(userId, pathId(request)), NO_STORE));
export const eventPUT = withSession(async (userId, request) => respond(userId, await updateEvent(userId, pathId(request), eventSchema.parse(await request.json()))));
export const eventPATCH = withSession(async (userId, request) => {
  const { safeFinish } = safeFinishSchema.parse(await request.json());
  await setSafeFinish(userId, pathId(request), safeFinish);
  return Response.json({ safeFinish });
});
export const eventDELETE = withSession(async (userId, request) => respond(userId, await cancelEvent(userId, pathId(request))));

export const eventGpxPOST = withSession(async (_userId, request) => {
  const file = await readUploadedFile(request, { missing: "Pilih file GPX dulu.", tooLarge: "File ini lebih dari 25 MB. Pilih file rute saja." });
  return file instanceof Response ? file : Response.json(readRouteFile(file));
});
