// Akses, persetujuan privasi, dan penghapusan akun (FR-ONB-14, FR-ADM-03/06, BR-ADM-03/05).
import { getOwnerPool, withUser } from "../db";
import { disconnect } from "../intervals/disconnect";
import { ONBOARDING_DONE } from "../profile/onboarding";

export type Access = { isActive: boolean; isAdmin: boolean; hasConsent: boolean; onboardingDone: boolean; language: "id" | "en" };

/** Dibaca di setiap halaman dan API: akun yang dinonaktifkan tertutup walau sesinya masih ada. */
export async function loadAccess(userId: string, policyVersion: string): Promise<Access> {
  const row = await withUser(userId, (trx) => trx.selectFrom("athlete").select(["status", "role", "onboarding_step", "language"])
    .select((eb) => eb.exists(eb.selectFrom("privacy_consent").select("id").where("policy_version", "=", policyVersion)).as("consented")).executeTakeFirst());
  return { isActive: row?.status === "aktif", isAdmin: row?.role === "admin", hasConsent: Boolean(row?.consented), onboardingDone: row !== undefined && row.onboarding_step >= ONBOARDING_DONE, language: row?.language === "en" ? "en" : "id" };
}

export async function loadStatus(userId: string): Promise<Pick<Access, "isActive" | "language">> {
  const row = await withUser(userId, (trx) => trx.selectFrom("athlete").select(["status", "language"]).executeTakeFirst());
  return { isActive: row?.status === "aktif", language: row?.language === "en" ? "en" : "id" };
}
export const isActive = async (userId: string): Promise<boolean> => (await loadStatus(userId)).isActive;

/** Nama dan email akun sendiri. Nama kosong = belum pernah diisi (akun dari undangan). */
export async function loadIdentity(userId: string): Promise<{ name: string; email: string }> {
  const { rows } = await getOwnerPool().query<{ name: string; email: string }>('select name, email from "user" where id = $1', [userId]);
  return { name: rows[0]?.name.trim() ?? "", email: rows[0]?.email ?? "" };
}

export async function saveConsent(userId: string, policyVersion: string): Promise<void> {
  await withUser(userId, (trx) => trx.insertInto("privacy_consent").values({ user_id: userId, policy_version: policyVersion }).onConflict((oc) => oc.doNothing()).execute());
}

export async function endSessions(userId: string): Promise<void> {
  await getOwnerPool().query('delete from auth_session where "userId" = $1', [userId]);
}

/** Akun tertutup saat ini juga; datanya dihapus retention.daily. */
export async function requestDeletion(userId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    await trx.updateTable("athlete").set({ status: "dihapus", deleted_at: now }).execute();
    await trx.insertInto("account_deletion").values({ user_id: userId, requested_at: now }).onConflict((oc) => oc.doNothing()).execute();
    await trx.deleteFrom("push_subscription").execute();
  });
  await endSessions(userId);
  await disconnect(userId);
  // Lepaskan akun intervals.icu-nya sekarang, supaya bisa dipakai lagi bila ia diundang ulang sebelum proses malam.
  await withUser(userId, (trx) => trx.deleteFrom("connection").execute());
}
