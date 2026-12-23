import { correctMemory, deleteMemory, loadMemories, memorySchema } from "@server/memory";
import { withSession } from "./handler";
import { pathId } from "./path-id";

export const memoriesGET = withSession(async (userId) => Response.json(await loadMemories(userId), { headers: { "cache-control": "no-store" } }));

export const memoryPATCH = withSession(async (userId, request) => {
  const { content } = memorySchema.parse(await request.json());
  await correctMemory(userId, pathId(request), content);
  return Response.json({ content });
});

/** Soft delete; tidak pernah dipakai lagi (BR-CHT-05). */
export const memoryDELETE = withSession(async (userId, request) => {
  await deleteMemory(userId, pathId(request));
  return Response.json({ deleted: true });
});
