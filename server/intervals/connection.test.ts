// Butuh DB termigrasi.
import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { checkConnection, connectWithApiKey, needsHistory, saveConnection, withConnection } from "./connection";
import { AthleteConflictError, IntervalsAuthError, NotConnectedError } from "./errors";
import { fakeActivity, stubIntervals } from "./test-fetch";

const users: string[] = [];
let userId = "";
let athleteId = "";
const readConnection = () => withUser(userId, (trx) => trx.selectFrom("connection").selectAll().executeTakeFirst());
const readNotifications = () => withUser(userId, (trx) => trx.selectFrom("notification").select("kind").execute());
const rejectAll = { "/": () => new Response("", { status: 401 }) };

beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
beforeEach(async () => {
  userId = await createTestUser();
  users.push(userId);
  athleteId = `i${randomBytes(6).readUIntBE(0, 6)}`;
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("API key diuji dulu, lalu disimpan terenkripsi", async () => {
  stubIntervals({ [`/athlete/${athleteId}`]: { id: athleteId } });
  await connectWithApiKey(userId, athleteId, "kunci-rahasia");
  expect(await needsHistory(userId)).toBe(true);
  const row = await readConnection();
  expect(row).toMatchObject({ status: "terhubung", method: "api_key", intervals_athlete_id: athleteId });
  expect(row?.token_enc?.toString("utf8")).not.toContain("kunci-rahasia");
});

test("API key ditolak → tidak ada yang disimpan", async () => {
  stubIntervals(rejectAll);
  await expect(connectWithApiKey(userId, athleteId, "salah")).rejects.toThrow(IntervalsAuthError);
  expect(await readConnection()).toBeUndefined();
});

test("akun intervals.icu lain atau milik pengguna lain ditolak", async () => {
  await saveConnection(userId, { method: "api_key", token: "a", athleteId });
  await expect(saveConnection(userId, { method: "oauth", token: "b", athleteId: "i1" })).rejects.toThrow(AthleteConflictError);
  const other = await createTestUser();
  users.push(other);
  await expect(saveConnection(other, { method: "api_key", token: "c", athleteId })).rejects.toThrow(AthleteConflictError);
});

test("EC-DAT-01: 401 → terputus + satu pengingat, data lama tetap; cek koneksi memulihkan", async () => {
  await saveConnection(userId, { method: "api_key", token: "a", athleteId });
  await withUser(userId, (trx) => trx.insertInto("activity").values({ user_id: userId, intervals_id: "lama", start_at: new Date(), date_local: "2026-12-01", type: "Ride", is_cycling: true }).execute());
  await withUser(userId, (trx) => trx.updateTable("connection").set({ history_imported_at: new Date() }).execute());
  stubIntervals(rejectAll);
  await expect(withConnection(userId, {}, ({ client }) => client.getActivity("a1"))).rejects.toThrow(IntervalsAuthError);
  expect((await readConnection())?.status).toBe("terputus");
  await expect(withConnection(userId, {}, async () => undefined)).rejects.toThrow(NotConnectedError);
  expect((await checkConnection(userId)).status).toBe("terputus");
  expect(await readNotifications()).toEqual([{ kind: "koneksi" }]);
  expect(await withUser(userId, (trx) => trx.selectFrom("activity").select("intervals_id").execute())).toHaveLength(1);

  stubIntervals({ [`/athlete/${athleteId}/activities`]: [fakeActivity("a1"), fakeActivity("a2", { start_date: "2026-12-21T23:10:00Z", device_name: "Jam Baru" })] });
  expect(await checkConnection(userId)).toEqual({ status: "terhubung", lastActivityAt: "2026-12-21T23:10:00Z", deviceName: "Jam Baru" });
  expect(await needsHistory(userId)).toBe(true); // ride selama terputus diambil impor ulang
  expect((await readConnection())?.status).toBe("terhubung");
});

test("token baru yang disimpan selagi job lama ditolak tidak ikut terputus", async () => {
  await saveConnection(userId, { method: "api_key", token: "lama", athleteId });
  await expect(withConnection(userId, {}, async () => {
    await saveConnection(userId, { method: "api_key", token: "baru", athleteId });
    throw new IntervalsAuthError();
  })).rejects.toThrow(IntervalsAuthError);
  expect((await readConnection())?.status).toBe("terhubung");
});

test("belum terhubung → status belum, tanpa request", async () => {
  const calls = stubIntervals({});
  expect((await checkConnection(userId)).status).toBe("belum");
  expect(calls).toHaveLength(0);
});
