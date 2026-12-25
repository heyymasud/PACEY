// Butuh DB termigrasi (tabel better-auth).
import { readdirSync } from "node:fs";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { POLICY_VERSION, ROUTES } from "@/shared/config";
import { saveConsent } from "@server/account";
import { auth } from "@server/auth";
import { closeDb, withUser } from "@server/db";
import { createTestUser, deleteTestUsers } from "@server/db/test-user";
import { ONBOARDING_DONE } from "@server/profile/onboarding";
import { config, proxy } from "./proxy";

const VALID = "better-auth.session_token=sah";
const HOST = "http://localhost:3000";
let userId: string;

const visit = async (path: string, cookie?: string) =>
  (await proxy(new NextRequest(HOST + path, { headers: cookie ? { cookie } : {} }))).headers.get("location")?.replace(HOST, "") ?? null;
const loginAs = (id: string) => vi.spyOn(auth.api, "getSession").mockResolvedValue({ session: {}, user: { id } } as never);

beforeAll(async () => { userId = await createTestUser(); });
afterEach(() => vi.restoreAllMocks());
afterAll(async () => {
  await deleteTestUsers([userId]);
  await closeDb();
});

test("alamat utama → beranda, bukan 404", async () => {
  expect(await visit("/")).toBe(ROUTES.home);
  expect(config.matcher).toContain("/");
});

test("semua layar aplikasi lewat gerbang", () => {
  const screens = readdirSync("app/(app)", { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== "komponen").map(({ name }) => name);
  const guarded = config.matcher.map((path) => path.split("/")[1]);
  expect(screens.filter((name) => !guarded.includes(name))).toEqual([]);
});

test("tanpa sesi sah → form login", async () => {
  expect(await visit("/masuk")).toBeNull();
  expect(await visit("/masuk", "better-auth.session_token=basi.palsu")).toBeNull();
  expect(await visit("/pengaturan?a=1")).toBe("/masuk?next=%2Fpengaturan%3Fa%3D1");
});

test("DB gagal → form login tetap terbuka", async () => {
  vi.spyOn(auth.api, "getSession").mockRejectedValue(new Error("DB mati"));
  expect(await visit("/masuk", VALID)).toBeNull();
});

test("FR-ONB-14: belum setuju kebijakan → /persetujuan dari semua layar; sesudahnya layar itu tertutup", async () => {
  loginAs(userId);
  expect(await visit("/hari-ini", VALID)).toBe(ROUTES.consent);
  expect(await visit("/onboarding", VALID)).toBe(ROUTES.consent);
  expect(await visit("/persetujuan", VALID)).toBeNull();
  await saveConsent(userId, POLICY_VERSION);
  expect(await visit("/persetujuan", VALID)).toBe(ROUTES.home);
});

test("onboarding belum selesai → semua layar aplikasi ke /onboarding, query ikut", async () => {
  loginAs(userId);
  expect(await visit("/masuk", VALID)).toBe(ROUTES.home);
  expect(await visit("/hari-ini?koneksi=gagal", VALID)).toBe("/onboarding?koneksi=gagal");
  expect(await visit("/pengaturan", VALID)).toBe("/onboarding");
  expect(await visit("/onboarding", VALID)).toBeNull();
});

test("onboarding selesai → layar aplikasi terbuka, /onboarding ke beranda", async () => {
  loginAs(userId);
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ onboarding_step: ONBOARDING_DONE }).execute());
  expect(await visit("/pengaturan", VALID)).toBeNull();
  expect(await visit("/onboarding", VALID)).toBe(ROUTES.home);
});

test("/admin hanya untuk admin", async () => {
  loginAs(userId);
  expect(await visit("/admin", VALID)).toBe(ROUTES.home);
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ role: "admin" }).execute());
  expect(await visit("/admin", VALID)).toBeNull();
});

test("BR-ADM-05: akun nonaktif diperlakukan seperti belum login", async () => {
  loginAs(userId);
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ status: "nonaktif" }).execute());
  expect(await visit("/masuk", VALID)).toBeNull();
  expect(await visit("/hari-ini", VALID)).toBe("/masuk?next=%2Fhari-ini");
});
