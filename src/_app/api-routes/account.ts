import { POLICY_VERSION } from "@/shared/config";
import { loadIdentity, requestDeletion, saveConsent } from "@server/account";
import { loadAvatar } from "@server/progress/view";
import { z } from "zod";
import { apiError, withSession } from "./handler";

/** Untuk foto profil dan sapaan di kepala layar. */
export const accountGET = withSession(async (userId) => {
  const [identity, avatar] = await Promise.all([loadIdentity(userId), loadAvatar(userId)]);
  return Response.json({ ...identity, ...avatar });
});

const consentSchema = z.object({ version: z.string(), health: z.literal(true), ai: z.literal(true) });

/** Halaman lama yang masih terbuka mengirim versi lama: ditolak, supaya yang disetujui selalu isi yang berlaku. */
export const consentPOST = withSession(async (userId, request) => {
  const { version } = consentSchema.parse(await request.json());
  if (version !== POLICY_VERSION) return apiError(409, "POLICY_CHANGED", "Kebijakan privasinya baru saja berubah. Muat ulang halaman.");
  await saveConsent(userId, version);
  return Response.json({ version });
}, { needsConsent: false });

const deleteSchema = z.object({ confirm: z.literal("HAPUS", "Ketik HAPUS.") });

export const accountDELETE = withSession(async (userId, request) => {
  deleteSchema.parse(await request.json());
  await requestDeletion(userId);
  return Response.json({ status: "dihapus" });
}, { needsConsent: false });
