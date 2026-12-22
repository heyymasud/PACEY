import { checkConnection, connectWithApiKey, needsHistory } from "@server/intervals/connection";
import { getWebBoss } from "@server/jobs/web";
import { enqueueImport } from "@server/sync";
import { z } from "zod";
import { withSession } from "./handler";

const apiKeySchema = z.object({ athleteId: z.string().trim().regex(/^i?\d{1,20}$/), apiKey: z.string().trim().min(1).max(200) });

export const connectApiKeyPOST = withSession(async (userId, request) => {
  const { athleteId, apiKey } = apiKeySchema.parse(await request.json());
  await connectWithApiKey(userId, athleteId, apiKey);
  if (await needsHistory(userId)) await enqueueImport(await getWebBoss(), userId);
  return Response.json({ status: "terhubung" });
});

export const checkConnectionPOST = withSession(async (userId) => {
  const result = await checkConnection(userId);
  if (await needsHistory(userId)) await enqueueImport(await getWebBoss(), userId); // pulih dari terputus
  return Response.json(result);
});
