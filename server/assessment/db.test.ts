// Butuh DB termigrasi (005k). Ride dari intervals.icu palsu → sesi → label.
import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { processActivity } from "../activities";
import { closeDb, withUser } from "../db";
import { dateText } from "../db/dates";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveConnection } from "../intervals/connection";
import { clearForecasts, fakeSlots, fakeWeather, pickWilayah } from "../weather/test-forecast";
import { loadForecast } from "../weather";
import { fakeActivity, stubIntervals } from "../intervals/test-fetch";

const NOW = new Date("2026-12-22T12:00:00Z"); // Selasa 19.00 WIB
const users: string[] = [];
let userId: string;
let sessionId: string;

const streams = (minutes: number, bpm: number | null) => [
  { type: "time", data: Array.from({ length: minutes * 60 }, (_, i) => i) },
  { type: "heartrate", data: Array.from({ length: minutes * 60 }, () => bpm) },
  { type: "velocity_smooth", data: Array.from({ length: minutes * 60 }, () => 6) },
];

/** Ride pada tanggal lokal `date`; bpm 130 = Zona 2, 160 = Zona 4. */
async function ride(id: string, minutes: number, { bpm = 130, date = "2026-12-22", hour = "06", now = NOW, ...overrides }: Record<string, unknown> & { bpm?: number | null; date?: string; hour?: string; now?: Date } = {}) {
  const activity = fakeActivity(id, { moving_time: minutes * 60, elapsed_time: minutes * 60, start_date: `${date}T${hour}:00:00Z`, start_date_local: `${date}T${hour}:00:00`, analyzed: new Date(Date.now() + 60_000).toISOString(), ...overrides });
  stubIntervals({ [`/activity/${id}`]: activity, [`/activity/${id}/streams.json`]: streams(minutes, bpm) });
  await processActivity(userId, id, now);
}
const linked = async () => (await withUser(userId, (trx) => trx.selectFrom("activity").select(["intervals_id", "session_id"]).orderBy("start_at").execute())).map((row) => [row.intervals_id, row.session_id === sessionId]);
const assessment = () => withUser(userId, (trx) => trx.selectFrom("session_assessment").selectAll().where("session_id", "=", sessionId).executeTakeFirst());
const status = async () => (await withUser(userId, (trx) => trx.selectFrom("session").select(["status", dateText("date").as("date")]).where("id", "=", sessionId).executeTakeFirstOrThrow())).status;

beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await saveConnection(userId, { method: "api_key", token: "kunci", athleteId: `i${randomBytes(6).readUIntBE(0, 6)}` });
  sessionId = await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 }).returning("id").executeTakeFirstOrThrow();
    return (await trx.insertInto("session").values({ program_week_id: id, user_id: userId, date: "2026-12-22", kind: "endurance", category: "santai", duration_min: 60, zone_target: 2, explanation: "x" }).returning("id").executeTakeFirstOrThrow()).id;
  });
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("FR-DAT-09: ride di hari sesi dinilai, sesinya selesai, zona target dipakai untuk mencari lonjakan", async () => {
  await ride("a", 55);
  expect(await assessment()).toMatchObject({ label: "sesuai", duration_ratio: "0.917", zone_ratio: "1.000", rules_version: "1", flags: [] });
  expect(await status()).toBe("selesai");
  await ride("b", 20, { bpm: 160, hour: "10" });
  const row = await withUser(userId, (trx) => trx.selectFrom("activity").select("hr_summary").where("intervals_id", "=", "b").executeTakeFirstOrThrow());
  expect(row.hr_summary).toMatchObject({ aboveTarget: [{ startS: 0, durationS: 1200 }] });
});

test("BR-PRG-15, EC-PRG-03: berangkat 30 + pulang 30 → satu label dari 60 menit, dihitung ulang saat ride kedua masuk", async () => {
  await ride("pergi", 30);
  expect(await assessment()).toMatchObject({ label: "sebagian", duration_ratio: "0.500" });
  await ride("pulang", 30, { hour: "17" });
  expect(await assessment()).toMatchObject({ label: "sesuai", duration_ratio: "1.000" });
  expect(await linked()).toEqual([["pergi", true], ["pulang", true]]);
});

test("BR-INS-06: tanpa HR → label dari durasi saja", async () => {
  await ride("a", 50, { bpm: null });
  expect(await assessment()).toMatchObject({ label: "sesuai", zone_ratio: null, flags: ["tanpa_hr"] });
});

test("bukan hari sesi, bukan sepeda, atau sesi istirahat → ride bebas", async () => {
  await ride("rabu", 60, { date: "2026-12-23" });
  await ride("lari", 60, { type: "Run" });
  expect(await linked()).toEqual([["lari", false], ["rabu", false]]);
  await withUser(userId, (trx) => trx.updateTable("session").set({ category: "istirahat", kind: "istirahat" }).execute());
  await ride("a", 60);
  expect(await assessment()).toBeUndefined();
  expect(await status()).toBe("terjadwal");
});

test("EC-DAT-05: terlambat di minggu yang sama dicocokkan; setelah minggunya lewat menjadi ride bebas", async () => {
  await ride("telat", 60, { now: new Date("2026-12-28T01:00:00Z") });
  expect(await assessment()).toBeUndefined();
  await ride("telat", 60, { now: new Date("2026-12-26T01:00:00Z") });
  expect((await assessment())?.label).toBe("sesuai");
  await ride("telat", 30, { now: new Date("2026-12-28T01:00:00Z") }); // dihitung ulang intervals.icu: tetap di sesinya
  expect(await assessment()).toMatchObject({ label: "sebagian" });
});

test("EC-DAT-09: ride dihapus atau menjadi lari → dinilai dari yang tersisa, lalu sesi terbuka lagi", async () => {
  await ride("a", 30);
  await ride("b", 30, { hour: "17" });
  stubIntervals({});
  await processActivity(userId, "b", NOW);
  expect(await assessment()).toMatchObject({ duration_ratio: "0.500" });
  await ride("a", 30, { type: "Run" });
  expect(await assessment()).toBeUndefined();
  expect(await status()).toBe("terjadwal");
});

test("jenis atau tanggal diubah tanpa hitung ulang intervals.icu → dipasangkan ulang; ulasan ride yang tersisa ditulis ulang", async () => {
  const analyzed = "2026-12-22T11:00:00Z";
  await withUser(userId, (trx) => trx.updateTable("connection").set({ connected_at: new Date("2026-12-01T00:00:00Z") }).execute());
  await ride("a", 30, { analyzed });
  await ride("b", 30, { hour: "10", analyzed });
  await withUser(userId, (trx) => trx.updateTable("insight").set({ status: "ai_ok" }).execute());
  await ride("b", 30, { hour: "10", analyzed, date: "2026-12-23" });
  expect(await assessment()).toMatchObject({ duration_ratio: "0.500" });
  expect(await withUser(userId, (trx) => trx.selectFrom("insight").select("status").execute())).toEqual([{ status: "pending" }, { status: "pending" }]);
  await withUser(userId, (trx) => trx.updateTable("insight").set({ status: "ai_ok" }).execute());
  await ride("a", 30, { analyzed });
  expect(await withUser(userId, (trx) => trx.selectFrom("insight").select("status").execute())).toEqual([{ status: "ai_ok" }, { status: "ai_ok" }]);
  await ride("a", 30, { analyzed, type: "Run" });
  expect(await assessment()).toBeUndefined();
});

test("dua ride diproses bersamaan tetap terhitung keduanya", async () => {
  const make = (id: string, hour: string) => fakeActivity(id, { moving_time: 1800, start_date: `2026-12-22T${hour}:00:00Z`, start_date_local: `2026-12-22T${hour}:00:00` });
  stubIntervals({ "/activity/a": make("a", "06"), "/activity/b": make("b", "17"), "/activity/a/streams.json": streams(30, 130), "/activity/b/streams.json": streams(30, 130) });
  await Promise.all([processActivity(userId, "a", NOW), processActivity(userId, "b", NOW)]);
  expect(await assessment()).toMatchObject({ duration_ratio: "1.000" });
});

test("isolasi: penilaian tidak terlihat pengguna lain", async () => {
  await ride("a", 55);
  const other = await createTestUser();
  users.push(other);
  expect(await withUser(other, (trx) => trx.selectFrom("session_assessment").select("id").execute())).toEqual([]);
});

test("BR-INS-04: heat index dari slot prakiraan terdekat ikut disimpan", async () => {
  const code = await pickWilayah(900);
  await withUser(userId, (trx) => trx.insertInto("profile").values({ user_id: userId, adm4_code: code }).execute());
  await loadForecast(code, { now: NOW, ...fakeWeather({ slots: fakeSlots("2026-12-22T00:00:00Z", 1, [{ at: "2026-12-22T06:00:00Z", t: 34, hu: 60 }]), place: 900 }) });
  await ride("panas", 60);
  const heat = () => withUser(userId, (trx) => trx.selectFrom("activity").select("heat_index_c").where("intervals_id", "=", "panas").executeTakeFirstOrThrow());
  const stored = Number((await heat()).heat_index_c);
  expect(stored).toBeGreaterThan(38);
  await clearForecasts([code]);
});
