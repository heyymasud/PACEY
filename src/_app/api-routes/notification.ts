import { enqueueForUser, JOBS } from "@server/jobs";
import { getWebBoss } from "@server/jobs/web";
import { loadNotifications, markRead, readSchema } from "@server/notification";
import { getPublicKey, saveSubscription, subscriptionSchema } from "@server/push";
import { runAfterResponse } from "./after-response";
import { withSession } from "./handler";

export const notificationsGET = withSession(async (userId) => Response.json(await loadNotifications(userId), { headers: { "cache-control": "no-store" } }));

export const notificationsReadPOST = withSession(async (userId, request) => Response.json(await markRead(userId, readSchema.parse(await request.json()).url)));

export const pushKeyGET = withSession(async () => Response.json({ publicKey: getPublicKey() }));

export const pushSubscribePOST = withSession(async (userId, request) => {
  const isNew = await saveSubscription(userId, subscriptionSchema.parse(await request.json()));
  if (isNew) runAfterResponse("notifikasi uji gagal diantrekan", async () => enqueueForUser(await getWebBoss(), JOBS.push, userId, "uji"));
  return Response.json({ isNew });
});
