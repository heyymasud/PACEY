// Butuh DB termigrasi. Server intervals.icu dipalsukan: alur nyata baru bisa diuji setelah OAuth app disetujui (S0-02).
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { authorizeUrl, connectWithOAuthCode } from "./oauth";

let userId = "";
beforeAll(async () => {
  vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64"));
  vi.stubEnv("BETTER_AUTH_URL", "https://uji.local");
  vi.stubEnv("INTERVALS_CLIENT_ID", "42");
  vi.stubEnv("INTERVALS_CLIENT_SECRET", "rahasia");
  userId = await createTestUser();
});
afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await deleteTestUsers([userId]);
  await closeDb();
});

test("URL izin memuat state, redirect URI, dan scope dipisah koma", () => {
  const url = new URL(authorizeUrl("acak"));
  expect(Object.fromEntries(url.searchParams)).toEqual({ client_id: "42", redirect_uri: "https://uji.local/api/oauth/intervals/callback", scope: "ACTIVITY:READ,WELLNESS:READ,SETTINGS:WRITE,ACTIVITY:WRITE", state: "acak" });
});

test("kode ditukar menjadi token dan koneksi oauth tersimpan", async () => {
  const athleteId = `i${randomBytes(6).readUIntBE(0, 6)}`;
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ access_token: "token", scope: "ACTIVITY:READ,WELLNESS:READ,SETTINGS:WRITE", athlete: { id: athleteId } }));
  vi.stubGlobal("fetch", fetchMock);
  await connectWithOAuthCode(userId, "kode");
  expect(String(fetchMock.mock.calls[0]?.[1].body)).toBe("client_id=42&client_secret=rahasia&code=kode");
  const row = await withUser(userId, (trx) => trx.selectFrom("connection").select(["method", "scopes", "intervals_athlete_id"]).executeTakeFirst());
  expect(row).toEqual({ method: "oauth", scopes: ["ACTIVITY:READ", "WELLNESS:READ", "SETTINGS:WRITE"], intervals_athlete_id: athleteId });
});

test("izin sebagian ditolak dan koneksi yang ada tidak ditimpa", async () => {
  const before = await withUser(userId, (trx) => trx.selectFrom("connection").selectAll().executeTakeFirst());
  vi.stubGlobal("fetch", async () => Response.json({ access_token: "token2", scope: "ACTIVITY:READ,WELLNESS:READ", athlete: { id: before?.intervals_athlete_id } }));
  await expect(connectWithOAuthCode(userId, "kode")).rejects.toThrow("SETTINGS:WRITE");
  expect(await withUser(userId, (trx) => trx.selectFrom("connection").selectAll().executeTakeFirst())).toEqual(before);
});
