// Undangan, status akun, putus koneksi, dan hapus akun terhadap DB termigrasi; intervals.icu dipalsukan.
import { randomBytes, randomUUID } from "node:crypto";
import { sql } from "kysely";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { createInvite, listUsers, setUserStatus } from "../admin";
import { auth } from "../auth";
import { acceptInvite, acceptSchema, EmailTakenError, InviteClosedError, isInviteOpen } from "../auth/invite";
import { closeDb, getOwnerPool, getSystemDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { needsHistory, saveConnection } from "../intervals/connection";
import { disconnect } from "../intervals/disconnect";
import { JOBS } from "../jobs";
import { createFakeBoss } from "../jobs/fake-boss";
import { runUserJob } from "../sync/worker";
import { loadAccess, requestDeletion, saveConsent } from "./index";

const PASSWORD = "sandi-uji-123";
const users: string[] = [];
let adminId = "";
let athleteId = "";

const newEmail = () => `uji-${randomUUID()}@uji.local`;
const makeAdmin = (id: string) => withUser(id, (trx) => trx.updateTable("athlete").set({ role: "admin" }).execute());
async function invited(email = newEmail()) {
  const code = await createInvite(adminId);
  const userId = await acceptInvite(code, { email, password: PASSWORD });
  users.push(userId);
  return { code, userId, email };
}
const signIn = (email: string) => auth.api.signInEmail({ body: { email, password: PASSWORD } });
const countSessions = async (userId: string) => (await getOwnerPool().query('select 1 from auth_session where "userId" = $1', [userId])).rowCount;
const readConnection = (userId: string) => withUser(userId, (trx) => trx.selectFrom("connection").selectAll().executeTakeFirst());
const stubRevoke = (status: number) => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

beforeAll(async () => {
  vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64"));
  users.push((adminId = await createTestUser()));
  await makeAdmin(adminId);
});
beforeEach(() => { athleteId = `i${randomBytes(6).readUIntBE(0, 6)}`; });
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  vi.unstubAllEnvs();
  await getSystemDb().deleteFrom("account_deletion").where("user_id", "in", users).execute();
  await deleteTestUsers(users);
  await closeDb();
});

test("FR-ADM-01: undangan membuat akun yang langsung bisa masuk, kosong, dan belum setuju privasi", async () => {
  const { userId, email } = await invited();
  expect((await signIn(email)).user.id).toBe(userId);
  expect(await loadAccess(userId, "v1")).toEqual({ isActive: true, isAdmin: false, hasConsent: false, onboardingDone: false, language: "id" });
});

test("EC-ADM-01: tautan yang sudah dipakai ditolak, juga setelah akunnya terhapus", async () => {
  const { code, userId } = await invited();
  const again = () => acceptInvite(code, { email: newEmail(), password: PASSWORD });
  await expect(again()).rejects.toThrow(InviteClosedError);
  await deleteTestUsers([userId]);
  expect(await isInviteOpen(code)).toBe(false);
  await expect(again()).rejects.toThrow(InviteClosedError);
});

test("dua orang memakai tautan yang sama bersamaan → hanya satu akun", async () => {
  const code = await createInvite(adminId);
  const emails = [newEmail(), newEmail()];
  const results = await Promise.allSettled(emails.map((email) => acceptInvite(code, { email, password: PASSWORD })));
  users.push(...results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])));
  expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
  expect((await getOwnerPool().query('select 1 from "user" where email = any($1)', [emails])).rowCount).toBe(1);
});

test("BR-ADM-06: tautan lewat 7 hari mati; menjelang 7 hari masih berlaku", async () => {
  const code = await createInvite(adminId);
  const age = (interval: string) => getOwnerPool().query("update invite set created_at = now() - $2::interval where code = $1", [code, interval]);
  await age("6 days 23 hours");
  expect(await isInviteOpen(code)).toBe(true);
  await age("7 days 1 minute");
  expect(await isInviteOpen(code)).toBe(false);
  await expect(acceptInvite(code, { email: newEmail(), password: PASSWORD })).rejects.toThrow(InviteClosedError);
});

test("email yang sudah terdaftar tidak menghabiskan undangan; huruf besar dianggap sama", async () => {
  const { email } = await invited();
  const code = await createInvite(adminId);
  await expect(acceptInvite(code, acceptSchema.parse({ email: email.toUpperCase(), password: PASSWORD }))).rejects.toThrow(EmailTakenError);
  expect(await isInviteOpen(code)).toBe(true);
});

test("AC-ADM-02: daftar pengguna hanya untuk admin dan tanpa kolom kesehatan", async () => {
  const { userId, email } = await invited();
  const listed = (await listUsers(adminId)).find(({ id }) => id === userId);
  expect(listed).toEqual({ id: userId, email, joinedAt: expect.any(Date), status: "aktif", isAdmin: false });
  expect(await listUsers(userId)).toEqual([]);
  await withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date: "2026-12-24" }).execute());
  expect(await withUser(adminId, (trx) => trx.selectFrom("wellness").selectAll().execute())).toEqual([]);
});

test("AC-ADM-03: nonaktif → sesi putus, tidak bisa masuk, job dilewati, data tetap; aktif lagi → riwayat diimpor ulang", async () => {
  const { userId, email } = await invited();
  await saveConnection(userId, { method: "oauth", token: "t", athleteId });
  await withUser(userId, (trx) => trx.updateTable("connection").set({ history_imported_at: new Date() }).execute());
  await signIn(email);
  expect(await setUserStatus(userId, "nonaktif")).toBe(true);
  expect(await countSessions(userId)).toBe(0);
  await expect(signIn(email)).rejects.toMatchObject({ body: { code: "ACCOUNT_INACTIVE" } });
  await expect(auth.api.signInEmail({ body: { email, password: "sandi-salah-1" } })).rejects.toMatchObject({ status: "UNAUTHORIZED" }); // status akun tidak bocor
  const handler = vi.fn(async () => undefined);
  await runUserJob(createFakeBoss().boss, JOBS.poll, { userId, slot: "uji" }, handler);
  expect(handler).not.toHaveBeenCalled();
  expect((await readConnection(userId))?.status).toBe("terhubung");

  expect(await setUserStatus(userId, "aktif")).toBe(true);
  expect((await signIn(email)).user.id).toBe(userId);
  expect(await needsHistory(userId)).toBe(true);
});

test("admin dan akun yang sedang dihapus tidak bisa diubah statusnya", async () => {
  expect(await setUserStatus(adminId, "nonaktif")).toBe(false);
  expect(await setUserStatus("tidak-ada", "nonaktif")).toBe(false);
  const { userId } = await invited();
  await requestDeletion(userId);
  expect(await setUserStatus(userId, "aktif")).toBe(false);
});

test("persetujuan berlaku per versi kebijakan", async () => {
  const { userId } = await invited();
  await saveConsent(userId, "v1");
  await saveConsent(userId, "v1");
  expect((await loadAccess(userId, "v1")).hasConsent).toBe(true);
  expect((await loadAccess(userId, "v2")).hasConsent).toBe(false);
});

test("FR-DAT-08: putus koneksi menghapus token, mencabut izin, data dan ID atlet tetap", async () => {
  const { userId } = await invited();
  await saveConnection(userId, { method: "oauth", token: "token-rahasia", athleteId });
  const fetchMock = stubRevoke(200);
  expect(await disconnect(userId)).toBe(true);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("https://intervals.icu/api/v1/disconnect-app", expect.objectContaining({ method: "DELETE", headers: expect.objectContaining({ authorization: "Bearer token-rahasia" }) }));
  expect(await readConnection(userId)).toMatchObject({ status: "belum", token_enc: null, intervals_athlete_id: athleteId, history_imported_at: null });
  expect(await disconnect(userId)).toBe(true); // tidak ada lagi yang dicabut
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each([[401, true], [500, false]])("intervals.icu menjawab %i saat dicabut → tercabut: %s; di PACEY tetap putus", async (status, isRevoked) => {
  const { userId } = await invited();
  await saveConnection(userId, { method: "oauth", token: "t", athleteId });
  stubRevoke(status);
  expect(await disconnect(userId)).toBe(isRevoked);
  expect((await readConnection(userId))?.token_enc).toBeNull();
});

test("AC-ADM-01: hapus akun → langsung keluar dan tidak bisa masuk; akun intervals.icu-nya bisa dipakai akun baru", async () => {
  const { userId, email } = await invited();
  await saveConnection(userId, { method: "oauth", token: "t", athleteId });
  await signIn(email);
  stubRevoke(500);
  await requestDeletion(userId);
  expect(await countSessions(userId)).toBe(0);
  expect((await loadAccess(userId, "v1")).isActive).toBe(false);
  await expect(signIn(email)).rejects.toMatchObject({ body: { code: "ACCOUNT_INACTIVE" } });
  const { userId: fresh } = await invited();
  await saveConnection(fresh, { method: "oauth", token: "t2", athleteId });
});

test("role aplikasi tidak bisa membaca undangan atau baris pengguna lain di tabel baru", async () => {
  const { userId } = await invited();
  await saveConsent(userId, "v1");
  await expect(withUser(userId, (trx) => sql`select * from invite`.execute(trx))).rejects.toThrow(/permission denied/);
  expect(await withUser(adminId, (trx) => trx.selectFrom("privacy_consent").selectAll().where("user_id", "=", userId).execute())).toEqual([]);
  for (const table of ["privacy_consent", "account_deletion"] as const) {
    const values = table === "privacy_consent" ? { user_id: userId, policy_version: "x" } : { user_id: userId };
    await expect(withUser(adminId, (trx) => trx.insertInto(table).values(values as never).execute())).rejects.toThrow(/row-level security/);
  }
});
