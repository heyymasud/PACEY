import { invitePath } from "@/shared/config";
import { createInvite, listUsers, setUserStatus, statusSchema } from "@server/admin";
import { requireEnv } from "@server/db";
import { apiError, withSession } from "./handler";

const ADMIN = { needsAdmin: true };

export const adminUsersGET = withSession(async (userId) => Response.json({ users: await listUsers(userId) }, { headers: { "cache-control": "no-store" } }), ADMIN);

export const adminInvitesPOST = withSession(async (userId) => Response.json({ url: new URL(invitePath(await createInvite(userId)), requireEnv("BETTER_AUTH_URL")).toString() }, { status: 201 }), ADMIN);

export const adminUserPATCH = withSession(async (_userId, request) => {
  const { status } = statusSchema.parse(await request.json());
  const target = decodeURIComponent(new URL(request.url).pathname.split("/").at(-1) ?? "");
  return (await setUserStatus(target, status)) ? Response.json({ status }) : apiError(404, "NOT_FOUND", "Pengguna itu tidak ada atau tidak bisa diubah.");
}, ADMIN);
