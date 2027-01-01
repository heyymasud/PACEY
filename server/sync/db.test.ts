// Alur sinkronisasi terhadap DB termigrasi; intervals.icu dipalsukan.
import { randomBytes } from "node:crypto";
import { sql } from "kysely";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { addHrChart, processActivity, saveActivities } from "../activities";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { needsHistory, saveConnection } from "../intervals/connection";
import { IntervalsDeferredError, NotConnectedError } from "../intervals/errors";
import { fakeActivity, stubIntervals } from "../intervals/test-fetch";
import { JOBS } from "../jobs";
import { createFakeBoss, type SentJob } from "../jobs/fake-boss";
import { addDays, localClock } from "../time";
import { fetchWellness, refreshWellnessOnOpen } from "../wellness";
import { importHistory, pollActivities, reconcileActivities, routeWebhookActivity } from "./index";
import { requestManualSync } from "./manual";
import { runUserJob } from "./worker";

const users: string[] = [];
const NOW = new Date();
const TODAY = localClock(NOW, "Asia/Jakarta").date;
let userId = "";
let athleteId = "";
let boss = createFakeBoss().boss;
let sent: SentJob[] = [];

const readActivity = (id: string) => withUser(userId, (trx) => trx.selectFrom("activity").selectAll().where("intervals_id", "=", id).executeTakeFirst());
const setConnection = (values: { last_webhook_at?: Date; connected_at?: Date }) => withUser(userId, (trx) => trx.updateTable("connection").set(values).execute());
const readConnection = () => withUser(userId, (trx) => trx.selectFrom("connection").selectAll().executeTakeFirstOrThrow());
const readUsage = async () => (await withUser(userId, (trx) => trx.selectFrom("api_usage").select("count").executeTakeFirst()))?.count ?? 0;
const jobsNamed = (name: string) => sent.filter((job) => job.name === name);
const streams = [
  { type: "time", data: Array.from({ length: 60 }, (_, i) => i) },
  { type: "heartrate", data: Array.from({ length: 60 }, (_, i) => (i < 40 ? 130 : 150)) },
  { type: "velocity_smooth", data: Array.from({ length: 60 }, () => 6) },
];

beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
beforeEach(async () => {
  userId = await createTestUser();
  users.push(userId);
  athleteId = `i${randomBytes(6).readUIntBE(0, 6)}`;
  ({ boss, sent } = createFakeBoss());
  await saveConnection(userId, { method: "api_key", token: "kunci", athleteId });
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("ride diproses: sumber, perangkat, detik per zona, hr_quality; pemrosesan kedua tidak mengambil stream lagi (EC-DAT-04)", async () => {
  const calls = stubIntervals({ "/activity/a1": fakeActivity("a1"), "/activity/a1/streams.json": streams });
  await processActivity(userId, "a1");
  expect(await readActivity("a1")).toMatchObject({
    source: "HUAWEI", device_name: "Jam Uji", ride_kind: "road", is_cycling: true, hr_quality: "ok",
    hr_summary: { movingS: 60, zoneS: [0, 40, 20, 0, 0], aboveTarget: [], chart: { perMinute: [137], avgBpm: 137, maxBpm: 150 } },
  });
  await processActivity(userId, "a1");
  expect(calls.map((c) => c.url.pathname.split("/").at(-1))).toEqual(["a1", "streams.json", "a1"]);
  expect(await withUser(userId, (trx) => trx.selectFrom("activity").select("id").execute())).toHaveLength(1);
});

test("EC-DAT-02: lari disimpan tanpa penilaian HR", async () => {
  const calls = stubIntervals({ "/activity/r1": fakeActivity("r1", { type: "Run" }) });
  await processActivity(userId, "r1");
  const row = await readActivity("r1");
  expect(row).toMatchObject({ is_cycling: false, ride_kind: null, hr_quality: null });
  expect(row?.processed_at).not.toBeNull();
  expect(calls).toHaveLength(1);
});

test("EC-DAT-03: ride tanpa stream HR → tidak_ada", async () => {
  stubIntervals({ "/activity/g1": fakeActivity("g1", { icu_hr_zones: null }), "/activity/g1/streams.json": streams.filter((s) => s.type !== "heartrate") });
  await processActivity(userId, "g1");
  expect((await readActivity("g1"))?.hr_quality).toBe("tidak_ada");
});

test("polling hanya meng-enqueue aktivitas baru yang sudah dianalisis", async () => {
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [fakeActivity("a1"), fakeActivity("a2", { analyzed: null, start_date_local: `${TODAY}T06:00:00` })], "/activity/a1": fakeActivity("a1"), "/activity/a1/streams.json": streams });
  await pollActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["a1"]);
  await processActivity(userId, "a1");
  await pollActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process)).toHaveLength(1);
  expect((await readConnection()).last_sync_at).toEqual(NOW);
});

test("rekonsiliasi & impor menunggu ride yang masih dianalisis; ride lama diambil apa adanya", async () => {
  const fresh = fakeActivity("baru", { analyzed: null, start_date_local: `${TODAY}T06:00:00` });
  const old = fakeActivity("lama", { analyzed: null, start_date_local: `${addDays(TODAY, -3)}T06:00:00` });
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [fresh, old], [`/athlete/${athleteId}/wellness`]: [], [`/athlete/${athleteId}/sport-settings/Ride`]: {} });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["lama"]);
  await importHistory(boss, userId, NOW);
  expect(await readActivity("baru")).toBeUndefined();
  expect(await readActivity("lama")).toBeDefined();
});

test("ride yang dihitung ulang intervals.icu diproses lagi; rasa ride tetap", async () => {
  const start_date_local = `${addDays(TODAY, -2)}T06:00:00`; // sama sejak awal: ride yang pindah tanggal memang diproses lagi
  stubIntervals({ "/activity/a1": fakeActivity("a1", { start_date_local }), "/activity/a1/streams.json": streams });
  await processActivity(userId, "a1");
  await withUser(userId, (trx) => trx.updateTable("activity").set({ rpe: "pas" }).execute());
  const list = `/athlete/${athleteId}/activities`;
  stubIntervals({ [list]: [fakeActivity("a1", { start_date_local })] });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process)).toHaveLength(0);

  const changed = fakeActivity("a1", { start_date_local, analyzed: new Date(Date.now() + 60_000).toISOString(), icu_training_load: 55, icu_hr_zones: [100, 120, 145, 170, 190] });
  stubIntervals({ [list]: [changed], "/activity/a1": changed, "/activity/a1/streams.json": streams });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["a1"]);
  await processActivity(userId, "a1");
  expect(await readActivity("a1")).toMatchObject({ load: "55", rpe: "pas", hr_summary: { zoneS: [0, 0, 40, 20, 0] } });
});

test("jenis ride 20 hari lalu diubah tanpa hitung ulang → diproses lagi; ride lama yang belum pernah diproses tidak", async () => {
  const start_date_local = `${addDays(TODAY, -20)}T06:00:00`;
  const before = [fakeActivity("a1", { start_date_local }), fakeActivity("lama", { start_date_local })];
  await saveActivities(userId, before);
  await withUser(userId, (trx) => trx.updateTable("activity").set({ processed_at: new Date() }).where("intervals_id", "=", "a1").execute());
  const list = `/athlete/${athleteId}/activities`;
  stubIntervals({ [list]: before });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process)).toHaveLength(0);
  stubIntervals({ [list]: before.map((activity) => ({ ...activity, type: "Run" })) });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["a1"]);
});

test("ride yang hilang dari daftar dihapus hanya setelah API menjawab 404", async () => {
  const day = (n: number) => `${addDays(TODAY, -n)}T06:00:00`;
  const [hapus, ada, tua] = [fakeActivity("hapus", { start_date_local: day(20) }), fakeActivity("ada", { start_date_local: day(3) }), fakeActivity("tua", { start_date_local: day(60) })];
  await saveActivities(userId, [hapus, ada, tua]);
  await withUser(userId, (trx) => trx.updateTable("activity").set({ processed_at: new Date() }).execute());
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [], "/activity/ada": ada });
  await reconcileActivities(boss, userId, NOW);
  const candidates = jobsNamed(JOBS.process).map((j) => String(j.data.intervalsId));
  expect(candidates.sort()).toEqual(["ada", "hapus"]);
  for (const id of candidates) await processActivity(userId, id);
  expect(await readActivity("hapus")).toBeUndefined();
  expect(await readActivity("ada")).toBeDefined();
  expect(await readActivity("tua")).toBeDefined();
});

test("grafik detak ride lama dicicil: label dan zona yang sudah ada tidak berubah", async () => {
  const day = (n: number) => `${addDays(TODAY, -n)}T06:00:00`;
  const rides = [fakeActivity("impor", { start_date_local: day(30) }), fakeActivity("lama", { start_date_local: day(20) }), fakeActivity("rusak", { start_date_local: day(12) }), fakeActivity("jadi", { start_date_local: day(10) })];
  await saveActivities(userId, rides);
  const store = (id: string, hr_quality: string, summary: object) => withUser(userId, (trx) => trx.updateTable("activity").set({ hr_quality, hr_summary: JSON.stringify(summary), processed_at: NOW }).where("intervals_id", "=", id).execute());
  const old = { movingS: 99, zoneS: [99, 0, 0, 0, 0], aboveTarget: [], inTarget: [] };
  await store("lama", "ok", old);
  await store("rusak", "rusak", old);
  await store("jadi", "ok", { ...old, chart: {} });
  stubIntervals({ [`/athlete/${athleteId}/activities`]: rides, "/activity/lama": rides[1], "/activity/lama/streams.json": streams, "/activity/rusak": rides[2], "/activity/rusak/streams.json": streams, "/activity/impor": rides[0], "/activity/impor/streams.json": streams });
  await reconcileActivities(boss, userId, NOW);
  const queued = jobsNamed(JOBS.chart).map((j) => String(j.data.intervalsId));
  expect(queued.sort()).toEqual(["impor", "lama", "rusak"]);
  for (const id of queued) await addHrChart(userId, id);
  expect(await readActivity("lama")).toMatchObject({ hr_quality: "ok", processed_at: NOW, hr_summary: { ...old, chart: { perMinute: [137] } } });
  expect(await readActivity("rusak")).toMatchObject({ hr_quality: "rusak", processed_at: NOW, hr_summary: { ...old, chart: { perMinute: [137] } } });
  expect(await readActivity("impor")).toMatchObject({ hr_quality: "ok", processed_at: null, session_id: null, hr_summary: { movingS: 60, chart: { perMinute: [137] } } });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.chart)).toHaveLength(3);
});

/** Dikayuh 40 menit dengan jeda 1 jam setelah menit ke-20: kecepatan rapat, detak di jam sebenarnya. */
const SHIFTED_TIME = [...Array.from({ length: 2400 }, (_, i) => i), ...Array.from({ length: 1200 }, (_, i) => 4800 + i)];
const shiftedStreams = [
  { type: "time", data: SHIFTED_TIME },
  { type: "heartrate", data: SHIFTED_TIME.map((s) => (s < 1200 || s >= 4800 ? 130 : null)) },
  { type: "velocity_smooth", data: SHIFTED_TIME.map((s) => (s < 2400 ? 5 : null)) },
];
const shiftedRide = (id: string, overrides = {}) => fakeActivity(id, { start_date_local: `${addDays(TODAY, -2)}T06:00:00`, moving_time: 3600, distance: 12_000, average_speed: 5, ...overrides });

test("EC-DAT-10: waktu gerak ride yang dijeda dikoreksi; sinkron ulang tidak menimpanya dan tidak memprosesnya lagi", async () => {
  const ride = shiftedRide("jeda");
  const list = `/athlete/${athleteId}/activities`;
  const calls = stubIntervals({ [list]: [ride], "/activity/jeda": ride, "/activity/jeda/streams.json": shiftedStreams });
  await processActivity(userId, "jeda");
  const corrected = { moving_time_s: 2400, source_moving_time_s: 3600, hr_quality: "ok" };
  expect(await readActivity("jeda")).toMatchObject(corrected);
  for (let i = 0; i < 2; i++) await reconcileActivities(boss, userId, NOW);
  await processActivity(userId, "jeda");
  expect(jobsNamed(JOBS.process)).toHaveLength(0);
  expect(calls.filter((c) => c.url.pathname.endsWith("streams.json"))).toHaveLength(1);
  expect(await readActivity("jeda")).toMatchObject(corrected);

  // Angka aslinya berubah di intervals.icu: diproses lagi, dan koreksi lama tidak tersisa.
  const fixed = shiftedRide("jeda", { moving_time: 2400 });
  stubIntervals({ [list]: [fixed], "/activity/jeda": fixed, "/activity/jeda/streams.json": shiftedStreams });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["jeda"]);
  expect(await readActivity("jeda")).toMatchObject({ moving_time_s: 2400, source_moving_time_s: null, processed_at: null });
  await processActivity(userId, "jeda");
  expect(await readActivity("jeda")).toMatchObject({ moving_time_s: 2400, source_moving_time_s: null });
});

test("EC-DAT-10: ride yang sudah dihitung tidak dikoreksi saat grafiknya dilengkapi; ride impor yang belum pernah dihitung dikoreksi", async () => {
  const rides = [shiftedRide("lama"), shiftedRide("impor")];
  await saveActivities(userId, rides);
  const old = { movingS: 3600, zoneS: [0, 2400, 0, 0, 0], aboveTarget: [], inTarget: [] };
  await withUser(userId, (trx) => trx.updateTable("activity").set({ hr_quality: "rusak", hr_summary: JSON.stringify(old), processed_at: NOW }).where("intervals_id", "=", "lama").execute());
  stubIntervals({ "/activity/lama": rides[0], "/activity/lama/streams.json": shiftedStreams, "/activity/impor": rides[1], "/activity/impor/streams.json": shiftedStreams });
  for (const id of ["lama", "impor"]) await addHrChart(userId, id);
  expect(await readActivity("lama")).toMatchObject({ moving_time_s: 3600, source_moving_time_s: null, hr_quality: "rusak", hr_summary: old });
  expect(await readActivity("impor")).toMatchObject({ moving_time_s: 2400, source_moving_time_s: 3600, hr_quality: "ok" });
});

test("webhook: dipetakan ke pengguna, menutup polling cadangan, singletonKey sama dengan polling, menunggu analisis selesai", async () => {
  await withUser(userId, (trx) => trx.updateTable("connection").set({ poll_fallback: true }).execute());
  await routeWebhookActivity(boss, { athleteId, intervalsId: "a1", deleted: false }, NOW);
  await routeWebhookActivity(boss, { athleteId: "tidak-dikenal", intervalsId: "a1", deleted: false }, NOW);
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [fakeActivity("a1")] });
  await pollActivities(boss, userId, NOW);
  const keys = jobsNamed(JOBS.process).map((j) => j.options.singletonKey);
  expect(keys).toEqual([keys[0], keys[0]]);
  expect(jobsNamed(JOBS.process).map((j) => j.options.startAfter)).toEqual([90, undefined]);
  expect(await readConnection()).toMatchObject({ poll_fallback: false, last_webhook_at: NOW });
});

test("webhook: hitung ulang ride tersimpan >7 hari dilewati, penghapusannya tidak", async () => {
  const day = (n: number) => `${addDays(TODAY, -n)}T06:00:00`;
  await saveActivities(userId, [fakeActivity("tua", { start_date_local: day(8) }), fakeActivity("batas", { start_date_local: day(7) })]);
  for (const intervalsId of ["tua", "batas", "baru"]) await routeWebhookActivity(boss, { athleteId, intervalsId, deleted: false }, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual(["batas", "baru"]);
  await routeWebhookActivity(boss, { athleteId, intervalsId: "tua", deleted: true }, NOW);
  expect(jobsNamed(JOBS.process)).toHaveLength(3);
});

test("rekonsiliasi: paling banyak 10 penghapusan dicek per malam, tertua dulu", async () => {
  await saveActivities(userId, Array.from({ length: 12 }, (_, i) => fakeActivity(`x${i}`, { start_date_local: `${addDays(TODAY, -20 - i)}T06:00:00` })));
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [] });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process).map((j) => j.data.intervalsId)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((i) => `x${i}`));
});

test("ride yang diubah menjadi bukan sepeda kehilangan ringkasan HR", async () => {
  stubIntervals({ "/activity/a1": fakeActivity("a1"), "/activity/a1/streams.json": streams });
  await processActivity(userId, "a1");
  await saveActivities(userId, [fakeActivity("a1", { type: "Run" })]);
  expect(await readActivity("a1")).toMatchObject({ is_cycling: false, hr_quality: null, hr_summary: null });
});

test("zona ditolak 403: impor tetap selesai dan koneksi tidak terputus; 401 tetap memutus", async () => {
  const replies = { [`/athlete/${athleteId}/activities`]: [], [`/athlete/${athleteId}/wellness`]: [] };
  const zones = `/athlete/${athleteId}/sport-settings/Ride`;
  stubIntervals({ ...replies, [zones]: () => new Response("", { status: 403 }) });
  await importHistory(boss, userId, NOW);
  expect(await readConnection()).toMatchObject({ status: "terhubung", history_imported_at: NOW });
  stubIntervals({ ...replies, [zones]: () => new Response("", { status: 401 }) });
  await expect(importHistory(boss, userId, NOW)).rejects.toThrow();
  expect((await readConnection()).status).toBe("terputus");
});

test("rekonsiliasi: yang terlewat diproses; polling cadangan hanya untuk OAuth tanpa webhook >24 jam", async () => {
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [fakeActivity("a1", { start_date_local: `${TODAY}T06:00:00` })] });
  const old = new Date(NOW.getTime() - 25 * 3600_000);
  await setConnection({ connected_at: old });
  await reconcileActivities(boss, userId, NOW);
  expect(jobsNamed(JOBS.process)).toHaveLength(1);
  expect((await readConnection()).poll_fallback).toBe(false); // api_key sudah di-polling

  await saveConnection(userId, { method: "oauth", token: "t", athleteId });
  await setConnection({ last_webhook_at: new Date(NOW.getTime() - 23 * 3600_000) });
  await reconcileActivities(boss, userId, NOW);
  expect((await readConnection()).poll_fallback).toBe(false);
  await setConnection({ last_webhook_at: old });
  await reconcileActivities(boss, userId, NOW);
  expect((await readConnection()).poll_fallback).toBe(true);
});

test("FR-DAT-03: impor riwayat = aktivitas + wellness 42 hari + zona, lalu tidak diimpor ulang", async () => {
  const calls = stubIntervals({
    [`/athlete/${athleteId}/activities`]: [fakeActivity("h1"), fakeActivity("h2", { start_date_local: "2025-01-02T06:00:00" })],
    [`/athlete/${athleteId}/wellness`]: [{ id: "2026-12-01", ctl: 20, atl: 30, restingHR: 55, sleepSecs: 25000, weight: 70 }],
    [`/athlete/${athleteId}/sport-settings/Ride`]: { hr_zones: [120, 140, 155, 170, 190], max_hr: 190 },
  });
  await importHistory(boss, userId, NOW);
  expect(await withUser(userId, (trx) => trx.selectFrom("activity").select("id").execute())).toHaveLength(2);
  expect(await readConnection()).toMatchObject({ hr_zones: [120, 140, 155, 170, 190], max_hr: 190, history_imported_at: NOW });
  const range = calls.find((c) => c.url.pathname.endsWith("/wellness"))?.url.searchParams;
  expect((Date.parse(range?.get("newest") ?? "") - Date.parse(range?.get("oldest") ?? "")) / 86_400_000 + 1).toBe(42);
  expect(await readUsage()).toBe(3);
  expect(jobsNamed(JOBS.reconcile)).toHaveLength(1);
  await saveConnection(userId, { method: "oauth", token: "t", athleteId });
  expect(await needsHistory(userId)).toBe(false);
});

test("impor saat anggaran habis dilanjutkan besok, tanpa request", async () => {
  await withUser(userId, (trx) => trx.insertInto("api_usage").values({ user_id: userId, date: TODAY, count: 90 }).execute());
  const calls = stubIntervals({});
  await runUserJob(boss, JOBS.importHistory, { userId, slot: "awal" });
  expect(calls).toHaveLength(0);
  const startAfter = jobsNamed(JOBS.importHistory)[0]?.options.startAfter as Date;
  expect(localClock(startAfter, "Asia/Jakarta").minutes).toBe(0);
  expect(startAfter.getTime()).toBeGreaterThan(Date.now());
});

test("EC-DAT-06: job aktivitas yang ditunda dijadwalkan ulang; penundaan berulang tidak bentrok; polling dilewati", async () => {
  const retryAt = new Date(Date.now() + 60_000);
  const defer = async () => { throw new IntervalsDeferredError(retryAt, "429"); };
  await runUserJob(boss, JOBS.process, { userId, slot: "a1", intervalsId: "a1" }, defer);
  await runUserJob(boss, JOBS.process, { userId, slot: `a1@${NOW.toISOString()}`, intervalsId: "a1" }, defer);
  expect(sent.map((j) => j.data)).toEqual([1, 2].map(() => ({ userId, intervalsId: "a1", slot: `a1@${retryAt.toISOString()}` })));
  await runUserJob(boss, JOBS.poll, { userId, slot: "x" }, defer);
  expect(sent).toHaveLength(2);
});

test("koneksi tidak aktif menyelesaikan job; error lain diteruskan agar pg-boss mengulang", async () => {
  await runUserJob(boss, JOBS.poll, { userId, slot: "x" }, async () => { throw new NotConnectedError(); });
  await expect(runUserJob(boss, JOBS.poll, { userId, slot: "x" }, async () => { throw new Error("jaringan"); })).rejects.toThrow("jaringan");
});

test("wellness: ulang hanya bila data belum masuk; check-in pengguna tidak ditimpa", async () => {
  const path = `/athlete/${athleteId}/wellness`;
  await withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date: TODAY, feeling: "segar" }).execute());
  const first = stubIntervals({ [path]: [{ id: TODAY, ctl: 40, atl: 50 }], [`/athlete/${athleteId}/sport-settings/Ride`]: { hr_zones: [120], max_hr: 180 } });
  await fetchWellness(userId, "pagi", NOW);
  expect(first).toHaveLength(2);
  stubIntervals({ [path]: [{ id: TODAY, ctl: 40, atl: 50, restingHR: 54, sleepSecs: 27000 }] });
  await fetchWellness(userId, "ulang", NOW);
  const third = stubIntervals({});
  await fetchWellness(userId, "ulang", NOW);
  expect(third).toHaveLength(0);
  const row = await withUser(userId, (trx) => trx.selectFrom("wellness").selectAll().where("date", "=", sql<Date>`${TODAY}::date`).executeTakeFirst());
  expect(row).toMatchObject({ feeling: "segar", resting_hr: 54, sleep_s: 27000, ctl: "40.00", atl: "50.00" });
});

test("wellness: 7 hari ke belakang ikut diisi; hari tanpa data tetap kena jeda 30 menit", async () => {
  const calls = stubIntervals({ [`/athlete/${athleteId}/wellness`]: [{ id: addDays(TODAY, -1), sleepSecs: 25000 }] });
  await fetchWellness(userId, "langsung", NOW);
  expect(calls[0]?.url.searchParams.get("oldest")).toBe(addDays(TODAY, -7));
  expect(await withUser(userId, (trx) => trx.selectFrom("wellness").select("sleep_s").orderBy("date").execute())).toEqual([{ sleep_s: 25000 }, { sleep_s: null }]);
  expect(await refreshWellnessOnOpen(boss, userId, NOW)).toBe(false);
});

test("wellness saat app dibuka: maks 1×/30 menit", async () => {
  expect(await refreshWellnessOnOpen(boss, userId, NOW)).toBe(true);
  await withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date: TODAY, fetched_at: new Date(NOW.getTime() - 29 * 60_000) }).execute());
  expect(await refreshWellnessOnOpen(boss, userId, NOW)).toBe(false);
  await withUser(userId, (trx) => trx.updateTable("wellness").set({ fetched_at: new Date(NOW.getTime() - 30 * 60_000) }).execute());
  expect(await refreshWellnessOnOpen(boss, userId, NOW)).toBe(true);
});

test("FR-DAT-10: Sinkronkan sekarang, tekan kedua → SYNC_COOLDOWN, setelah 5 menit boleh lagi", async () => {
  expect(await requestManualSync(boss, userId, NOW)).toEqual({ queued: true });
  expect(sent.map((j) => j.name)).toEqual([JOBS.poll, JOBS.wellness]);
  expect(await requestManualSync(boss, userId, new Date(NOW.getTime() + 88_000))).toEqual({ queued: false, code: "SYNC_COOLDOWN", retryAfterS: 212 });
  expect(await requestManualSync(boss, userId, new Date(NOW.getTime() + 300_000))).toEqual({ queued: true });
});

test("dua tekan bersamaan hanya satu yang lolos", async () => {
  const results = await Promise.all([requestManualSync(boss, userId, NOW), requestManualSync(boss, userId, NOW)]);
  expect(results.filter((r) => r.queued)).toHaveLength(1);
});

test("batas lunak tercapai → SYNC_DAILY_LIMIT; belum terhubung → ditolak", async () => {
  await withUser(userId, (trx) => trx.insertInto("api_usage").values({ user_id: userId, date: TODAY, count: 90 }).execute());
  expect(await requestManualSync(boss, userId, NOW)).toEqual({ queued: false, code: "SYNC_DAILY_LIMIT" });
  await withUser(userId, (trx) => trx.updateTable("connection").set({ status: "terputus" }).execute());
  await expect(requestManualSync(boss, userId, NOW)).rejects.toThrow(NotConnectedError);
});

test("ulasan yang menunggu diantrekan saat rekonsiliasi, tanpa menunggu ride baru", async () => {
  await saveActivities(userId, [fakeActivity("tunggu"), fakeActivity("jadi")]);
  await withUser(userId, async (trx) => {
    const rides = await trx.selectFrom("activity").select(["id", "intervals_id"]).execute();
    await trx.insertInto("insight").values(rides.map(({ id, intervals_id }) => ({ user_id: userId, activity_id: id, sections: "{}", status: intervals_id === "tunggu" ? "pending" : "siap" }))).execute();
  });
  stubIntervals({ [`/athlete/${athleteId}/activities`]: [] });
  await runUserJob(boss, JOBS.reconcile, { userId, slot: TODAY });
  expect(jobsNamed(JOBS.insight).map(({ data }) => data.activityId)).toEqual([(await readActivity("tunggu"))?.id]);
});
