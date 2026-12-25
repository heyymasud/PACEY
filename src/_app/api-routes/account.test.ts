import { beforeEach, expect, test, vi } from "vitest";
import { POLICY_VERSION } from "@/shared/config";
import { accountDELETE, consentPOST } from "./account";
import { adminInvitesPOST } from "./admin";
import { connectApiKeyPOST } from "./connection";
import { inviteAcceptPOST, inviteGET } from "./invite";

const APP = "https://uji.local";
const { access, account, invite } = vi.hoisted(() => ({
  access: { isActive: true, isAdmin: false, hasConsent: true, onboardingDone: true },
  account: { requestDeletion: vi.fn(), saveConsent: vi.fn() },
  invite: { acceptInvite: vi.fn(), isInviteOpen: vi.fn(async () => true) },
}));
vi.mock("@server/auth", () => ({ auth: { api: { getSession: async () => ({ user: { id: "u1" } }) } } }));
vi.mock("@server/account", () => ({ loadAccess: async () => access, ...account }));
vi.mock("@server/admin", async (original) => ({ ...(await original<object>()), createInvite: async () => "a".repeat(32) }));
vi.mock("@server/auth/invite", async (original) => ({ ...(await original<object>()), ...invite }));
const { EmailTakenError, InviteClosedError } = await import("@server/auth/invite");

const send = (path: string, method: string, body?: object) => new Request(`${APP}/api/${path}`, { method, headers: { origin: APP }, ...(body && { body: JSON.stringify(body) }) });
const codeOf = async (response: Response) => (await response.json()).error?.code;

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_URL", APP);
  vi.clearAllMocks();
  Object.assign(access, { isActive: true, isAdmin: false, hasConsent: true });
});

test("hapus akun hanya dengan kata HAPUS persis, dan boleh sebelum setuju kebijakan", async () => {
  access.hasConsent = false;
  expect((await accountDELETE(send("account", "DELETE", { confirm: "hapus" }))).status).toBe(400);
  expect(account.requestDeletion).not.toHaveBeenCalled();
  expect((await accountDELETE(send("account", "DELETE", { confirm: "HAPUS" }))).status).toBe(200);
  expect(account.requestDeletion).toHaveBeenCalledWith("u1");
});

test("FR-ONB-14: persetujuan butuh kedua centang dan versi yang sedang berlaku", async () => {
  access.hasConsent = false;
  expect((await consentPOST(send("consent", "POST", { version: POLICY_VERSION, health: true, ai: false }))).status).toBe(400);
  expect(await codeOf(await consentPOST(send("consent", "POST", { version: "lama", health: true, ai: true })))).toBe("POLICY_CHANGED");
  expect(account.saveConsent).not.toHaveBeenCalled();
  expect((await consentPOST(send("consent", "POST", { version: POLICY_VERSION, health: true, ai: true }))).status).toBe(200);
  expect(account.saveConsent).toHaveBeenCalledWith("u1", POLICY_VERSION);
});

test("BR-ADM-01: hanya admin yang bisa membuat undangan", async () => {
  expect((await adminInvitesPOST(send("admin/invites", "POST"))).status).toBe(403);
  access.isAdmin = true;
  expect(await (await adminInvitesPOST(send("admin/invites", "POST"))).json()).toEqual({ url: `${APP}/undangan/${"a".repeat(32)}` });
});

test("C1: API key ditolak untuk pengguna biasa, dan untuk admin bila OAuth terpasang", async () => {
  const connect = () => connectApiKeyPOST(send("connection/api-key", "POST", {}));
  vi.stubEnv("INTERVALS_CLIENT_ID", "");
  expect(await codeOf(await connect())).toBe("OAUTH_REQUIRED");
  access.isAdmin = true;
  expect(await codeOf(await connect())).toBe("VALIDATION"); // lolos gerbang, isian kosong ditolak
  vi.stubEnv("INTERVALS_CLIENT_ID", "42");
  vi.stubEnv("INTERVALS_CLIENT_SECRET", "x");
  expect(await codeOf(await connect())).toBe("OAUTH_REQUIRED");
});

test("undangan: kode rusak tidak menyentuh database; sudah dipakai dan email terdaftar dibedakan", async () => {
  expect(await (await inviteGET(send("invites/rusak", "GET"))).json()).toEqual({ open: false });
  expect(invite.isInviteOpen).not.toHaveBeenCalled();
  const accept = () => inviteAcceptPOST(send(`invites/${"a".repeat(32)}/accept`, "POST", { email: "A@uji.local", password: "12345678" }));
  invite.acceptInvite.mockRejectedValueOnce(new InviteClosedError());
  expect(await codeOf(await accept())).toBe("INVITE_CLOSED");
  invite.acceptInvite.mockRejectedValueOnce(new EmailTakenError());
  expect(await codeOf(await accept())).toBe("EMAIL_TAKEN");
  expect((await accept()).status).toBe(201);
  expect(invite.acceptInvite).toHaveBeenLastCalledWith("a".repeat(32), { email: "a@uji.local", password: "12345678" });
  const foreign = new Request(`${APP}/api/invites/${"a".repeat(32)}/accept`, { method: "POST", headers: { origin: "https://jahat.example" }, body: "{}" });
  expect((await inviteAcceptPOST(foreign)).status).toBe(403);
});
