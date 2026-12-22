// Butuh DB termigrasi (api_usage).
import { afterAll, afterEach, beforeEach, expect, test, vi } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { localClock } from "../time";
import { createIntervalsClient } from "./client";
import { IntervalsAuthError, IntervalsDeferredError, IntervalsUnavailableError } from "./errors";
import { fakeActivity, stubIntervals } from "./test-fetch";
import { isSoftLimitReached } from "./usage";

const users: string[] = [];
let userId = "";
const auth = { method: "api_key", token: "kunci" } as const;
const today = () => localClock(new Date(), "Asia/Jakarta").date;
const setUsage = (count: number) => withUser(userId, (trx) => trx.insertInto("api_usage").values({ user_id: userId, date: today(), count }).execute());
const usage = () => withUser(userId, (trx) => trx.selectFrom("api_usage").select("count").executeTakeFirst()).then((row) => row?.count);

beforeEach(async () => {
  userId = await createTestUser();
  users.push(userId);
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("API key dikirim sebagai Basic auth user API_KEY dengan user-agent jelas", async () => {
  const calls = stubIntervals({ "/athlete/i1": { id: "i1" } });
  expect(await createIntervalsClient(userId, auth).getAthleteId("i1")).toBe("i1");
  expect(calls[0]?.headers.get("authorization")).toBe(`Basic ${btoa("API_KEY:kunci")}`);
  expect(calls[0]?.headers.get("user-agent")).toMatch(/PACEY/);
});

test("aktivitas Strava dan data tak dikenal dibuang", async () => {
  stubIntervals({ "/athlete/i1/activities": [{ id: "s1", source: "STRAVA", _note: "STRAVA activities are not available via the API" }, { id: "x" }, fakeActivity("a1")] });
  const activities = await createIntervalsClient(userId, auth).listActivities("i1", "2026-12-20");
  expect(activities.map((a) => a.id)).toEqual(["a1"]);
});

test("stream yang tidak ada (404) menjadi larik kosong", async () => {
  stubIntervals({});
  expect(await createIntervalsClient(userId, auth).getStreams("a1")).toEqual({ time: [], heartrate: [], velocity_smooth: [] });
});

test("batas lunak 90 menghentikan request biasa; prioritas lanjut sampai 100, tanpa fetch setelahnya", async () => {
  await setUsage(89);
  const calls = stubIntervals({ "/athlete/i1": { id: "i1" } });
  const normal = createIntervalsClient(userId, auth);
  await normal.getAthleteId("i1");
  expect(await isSoftLimitReached(userId)).toBe(true);
  await expect(normal.getAthleteId("i1")).rejects.toThrow(IntervalsDeferredError);
  const priority = createIntervalsClient(userId, auth, { priority: true });
  for (let i = 0; i < 10; i++) await priority.getAthleteId("i1");
  await expect(priority.getAthleteId("i1")).rejects.toThrow(/anggaran harian 100/);
  expect(calls).toHaveLength(11);
});

test("429 → ditunda sesuai Retry-After dan request berikutnya tidak dikirim", async () => {
  const calls = stubIntervals({ "/athlete/i1": () => new Response("", { status: 429, headers: { "retry-after": "120" } }) });
  const client = createIntervalsClient(userId, auth);
  const error = await client.getAthleteId("i1").catch((e: unknown) => e);
  expect(error).toBeInstanceOf(IntervalsDeferredError);
  const waitS = ((error as IntervalsDeferredError).retryAt.getTime() - Date.now()) / 1000;
  expect(waitS).toBeGreaterThan(115);
  expect(waitS).toBeLessThanOrEqual(120);
  await expect(client.getAthleteId("i1")).rejects.toThrow(/Retry-After/);
  expect(calls).toHaveLength(1);
});

test.each([
  ["HTML", () => new Response("<html>")],
  ["bentuk lain", () => Response.json({ nama: 1 })],
  ["jaringan putus", () => { throw new TypeError("fetch failed"); }],
])("jawaban rusak (%s) → IntervalsUnavailableError, bukan error input pengguna", async (_nama, reply) => {
  stubIntervals({ "/athlete/i1": reply });
  await expect(createIntervalsClient(userId, auth).getAthleteId("i1")).rejects.toThrow(IntervalsUnavailableError);
});

test("paling banyak 8 request per detik", async () => {
  stubIntervals({ "/athlete/i1": { id: "i1" } });
  const client = createIntervalsClient(userId, auth);
  const start = Date.now();
  await Promise.all(Array.from({ length: 9 }, () => client.getAthleteId("i1")));
  expect(Date.now() - start).toBeGreaterThanOrEqual(990);
});

test("401 → error kredensial, tetap dihitung di api_usage", async () => {
  stubIntervals({ "/athlete/i1": () => new Response("", { status: 401 }) });
  await expect(createIntervalsClient(userId, auth).getAthleteId("i1")).rejects.toThrow(IntervalsAuthError);
  expect(await usage()).toBe(1);
});
