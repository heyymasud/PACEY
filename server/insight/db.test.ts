// Butuh DB termigrasi (005k).
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { linkRide } from "../assessment";
import { addBike, deleteBike, listBikes, updateBike } from "../bike";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveConnection } from "../intervals/connection";
import { JOBS } from "../jobs";
import { createFakeBoss } from "../jobs/fake-boss";
import { loadToday } from "../today";
import { toZoneTimes } from "./facts";
import { loadInsight, RideNotFoundError, saveCause, saveRideBike, saveRpe } from "./index";
import { enqueuePendingInsights, writeInsight } from "./write";

const NOW = new Date("2026-12-22T12:00:00Z"); // Selasa 19.00 WIB
const users: string[] = [];
let userId: string;
let { boss, sent } = createFakeBoss();

const HR = { movingS: 3600, zoneS: [600, 1200, 1800, 0, 0], aboveTarget: [{ startS: 0, durationS: 1800 }], inTarget: [] };
const addRide = (id: string, values: Record<string, unknown> = {}) => withUser(userId, async (trx) => {
  const row = await trx.insertInto("activity").values({ user_id: userId, intervals_id: id, start_at: new Date("2026-12-22T00:00:00Z"), date_local: "2026-12-22", type: "Ride", is_cycling: true, ride_kind: "road", moving_time_s: 3600, distance_m: 21300, load: 45, hr_quality: "ok", hr_summary: JSON.stringify(HR), ...values }).returning("id").executeTakeFirstOrThrow();
  await linkRide(trx, userId, row.id, NOW);
  return row.id;
});
const notifications = () => withUser(userId, (trx) => trx.selectFrom("notification").select(["kind", "title", "url"]).execute());

beforeAll(() => vi.stubEnv("APP_ENCRYPTION_KEY", randomBytes(32).toString("base64")));
beforeEach(async () => {
  users.push((userId = await createTestUser()));
  ({ boss, sent } = createFakeBoss());
  await saveConnection(userId, { method: "api_key", token: "kunci", athleteId: `i${randomBytes(6).readUIntBE(0, 6)}` });
  await withUser(userId, async (trx) => {
    await trx.updateTable("connection").set({ connected_at: new Date("2026-12-01T00:00:00Z") }).execute();
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 }).returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("session").values([["2026-12-22", "endurance"], ["2026-12-24", "ride_panjang"]].map(([date, kind]) => ({ program_week_id: id, user_id: userId, date: date ?? "", kind: kind ?? "", category: "santai", duration_min: 60, zone_target: 2, explanation: "x" }))).execute();
  });
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

const readStored = (activityId: string) => withUser(userId, async (trx) => (await trx.selectFrom("insight").select(["status", "sections"]).where("activity_id", "=", activityId).executeTakeFirstOrThrow()));

test("FR-INS-01/02: ulasan langsung ada dan tetap sama saat dibuka lagi; satu notifikasi", async () => {
  const id = await addRide("a");
  await enqueuePendingInsights(boss, userId);
  expect(sent.map(({ name, data }) => [name, data.activityId])).toEqual([[JOBS.insight, id]]);
  for (let i = 0; i < 2; i++) await writeInsight(userId, id, NOW);
  const stored = await readStored(id);
  expect(stored.status).toBe("siap");
  const insight = await loadInsight(userId, id, NOW);
  expect(insight).toMatchObject({
    assessment: { label: "sebagian", planMin: 60, riddenMin: 60, soFar: false, timeOnly: false }, ride: { zoneMin: [10, 20, 30, 0, 0], km: 21.3, canAskCause: false },
    reasons: [{ value: "60 dari 60 menit", state: "cukup", note: null }, { value: "50% dari waktumu", state: "kurang", note: "Targetnya minimal 70%" }],
    text: { assessment: expect.any(String) },
    fueling: { medical: false, carbs: { gPerHour: 30, totalG: 30 }, recoveryIdeas: ["Singkong kukus", "Ubi kuning kukus", "Kentang kukus"] }, nextSession: { date: "2026-12-24", kind: "ride_panjang" },
  });
  expect((await loadInsight(userId, id, NOW)).text).toEqual(insight.text);
  expect(await readStored(id)).toEqual(stored);
  expect(await notifications()).toEqual([{ kind: "analisa_ride", title: "Ulasan ride-mu siap", url: `/insight/${id}` }]);
});

test("FR-INS-04, AC-INS-04: rasa ride mengubah label MTB dan ulasannya dipilih ulang", async () => {
  const id = await addRide("mtb", { ride_kind: "mtb" });
  const before = await loadInsight(userId, id, NOW);
  expect(before).toMatchObject({ assessment: { label: "sebagian", timeOnly: false }, reasons: [{}, { label: "Rasanya", state: "kosong" }], ride: { zoneMin: null }, limitations: [expect.stringContaining("Chest strap"), expect.stringContaining("rasa ride")] });
  await saveRpe(userId, id, "pas");
  expect((await readStored(id)).status).toBe("pending");
  const after = await loadInsight(userId, id, NOW);
  expect(after).toMatchObject({ assessment: { label: "sesuai" }, ride: { rpe: "pas" }, reasons: [{}, { label: "Rasanya", value: "Pas", state: "cukup" }] });
  expect(after.text.assessment).not.toBe(before.text.assessment);
});

test("dua ride sehari: hasil sementara, lalu label bersama; ulasan ride pertama dipilih ulang", async () => {
  const half = { moving_time_s: 1800, elapsed_time_s: 1800, hr_quality: "tidak_ada" };
  const first = await addRide("a", half);
  const soFar = await loadInsight(userId, first, NOW);
  expect(soFar).toMatchObject({ assessment: { riddenMin: 30, soFar: true }, reasons: [] });
  const later = await loadInsight(userId, first, new Date("2026-12-23T01:00:00Z"));
  expect(later.assessment?.soFar).toBe(false);
  expect(later.text.assessment).not.toBe(soFar.text.assessment);
  await addRide("b", { ...half, start_at: new Date("2026-12-22T10:00:00Z") });
  expect(await loadInsight(userId, first, NOW)).toMatchObject({ dayRides: 2, assessment: { label: "sesuai", riddenMin: 60, soFar: false, timeOnly: true }, reasons: [{ note: "Dari 2 ride hari itu" }, { state: "kosong" }] });
});

test("yang lebih lama dipilih dulu, supaya ulasan berikutnya tidak mengulang", async () => {
  const free = (day: number) => addRide(`r${day}`, { start_at: new Date(`2026-12-1${day}T00:00:00Z`), date_local: `2026-12-1${day}` });
  const ids = [await free(4), await free(5), await free(6), await free(7)];
  await writeInsight(userId, ids[3] ?? "", NOW);
  const texts = await Promise.all(ids.map(async (id) => { expect((await readStored(id)).status).toBe("siap"); return (await loadInsight(userId, id, NOW)).text; }));
  expect(new Set(texts.map(({ assessment }) => assessment)).size).toBe(4);
});

test("saran sebelumnya hanya disebut bila ulasannya sudah jadi sebelum ride ini mulai, dari hari sebelumnya", async () => {
  await withUser(userId, (trx) => trx.updateTable("session").set({ kind: "endurance" }).execute());
  const first = await addRide("lama");
  const setReady = (at: string) => withUser(userId, (trx) => trx.updateTable("insight").set({ updated_at: new Date(at) }).where("activity_id", "=", first).execute());
  const second = await addRide("baru", { start_at: new Date("2026-12-24T00:00:00Z"), date_local: "2026-12-24" });
  const sameDay = await addRide("sore", { start_at: new Date("2026-12-22T09:00:00Z") });
  await loadInsight(userId, first, NOW);
  const hasFollowUp = async (id: string) => (await loadInsight(userId, id, NOW)).details.some(({ title }) => title === "Saran sebelumnya");
  await setReady("2026-12-22T02:00:00Z");
  expect(await hasFollowUp(second)).toBe(true);
  expect(await hasFollowUp(sameDay)).toBe(false);
  await setReady("2026-12-25T00:00:00Z"); // misalnya semua ulasan lama dipilih ulang saat rilis
  expect(await hasFollowUp(second)).toBe(false);
});

test("tahap 3: sebab hanya untuk ride yang terasa berat, dan terhapus bila rasanya diganti", async () => {
  const id = await addRide("a");
  await expect(saveCause(userId, id, "teman")).rejects.toBeInstanceOf(RideNotFoundError);
  await saveRpe(userId, id, "berat");
  expect((await loadInsight(userId, id, NOW)).ride).toMatchObject({ canAskCause: true, cause: null });
  const before = (await loadInsight(userId, id, NOW)).text.assessment;
  await saveCause(userId, id, "teman");
  const after = await loadInsight(userId, id, NOW);
  expect(after.ride.cause).toBe("teman");
  expect(after.text.assessment).not.toBe(before);
  await saveRpe(userId, id, "pas");
  expect((await loadInsight(userId, id, NOW)).ride).toMatchObject({ canAskCause: false, cause: null });
});

test("tahap 2: sepeda terpilih otomatis, bisa diganti, bobotnya tampil di Detail; terisolasi antar pengguna", async () => {
  const id = await addRide("a");
  expect((await loadInsight(userId, id, NOW)).ride.bikeId).toBeNull();
  await addBike(userId, { name: "Harian", kind: "harian", weightKg: null });
  const [daily, road] = await addBike(userId, { name: "Road", kind: "road", weightKg: 9.5 });
  if (!daily || !road) throw new Error("sepeda uji kosong");
  const insight = await loadInsight(userId, id, NOW);
  expect(insight.ride.bikeId).toBe(road.id);
  expect(JSON.stringify(insight.details)).toContain("9,5 kg");
  await saveRideBike(userId, id, daily.id);
  expect((await loadInsight(userId, id, NOW)).ride.bikeId).toBe(daily.id);
  const other = await createTestUser();
  users.push(other);
  const [foreign] = await addBike(other, { name: "Lain", kind: "mtb", weightKg: 14 });
  await expect(saveRideBike(userId, id, foreign?.id ?? "")).rejects.toBeInstanceOf(RideNotFoundError);
  await expect(updateBike(other, road.id, { name: "Curi", kind: "road", weightKg: 9 })).rejects.toThrow();
  await deleteBike(other, road.id);
  expect(await listBikes(userId)).toHaveLength(2);
  await deleteBike(userId, daily.id);
  expect((await loadInsight(userId, id, NOW)).ride.bikeId).toBe(road.id);
});

test("ride lain dihapus, menjadi lari, atau rasa yang sama ditap lagi: ulasan mengikuti faktanya", async () => {
  const half = { moving_time_s: 1800, elapsed_time_s: 1800 };
  const [first, second] = [await addRide("a", half), await addRide("b", { ...half, start_at: new Date("2026-12-22T10:00:00Z") })];
  const statuses = () => withUser(userId, async (trx) => (await trx.selectFrom("insight").select(["activity_id", "status"]).orderBy("activity_id").execute()).map((row) => [row.activity_id, row.status]));
  const done = () => withUser(userId, (trx) => trx.updateTable("insight").set({ status: "siap", sections: "{}" }).execute());
  await saveRpe(userId, first, "pas");
  await done();
  await saveRpe(userId, first, "pas");
  expect(await statuses()).toEqual([[first, "siap"], [second, "siap"]]);
  await withUser(userId, async (trx) => {
    await trx.updateTable("activity").set({ type: "Run", is_cycling: false }).where("id", "=", second).execute();
    await linkRide(trx, userId, second, NOW);
  });
  expect(await statuses()).toEqual([[first, "pending"]]);
  await writeInsight(userId, second, NOW);
  expect(await notifications()).toEqual([]);
});

test("BR-INS-08 & riwayat lama: ride bebas tanpa label; sebelum terhubung tidak menunggu coach", async () => {
  const old = await addRide("lama", { start_at: new Date("2026-11-22T00:00:00Z"), date_local: "2026-11-22" });
  expect(await loadInsight(userId, old, NOW)).toMatchObject({ assessment: null, reasons: [] });
  await enqueuePendingInsights(boss, userId);
  expect(sent).toEqual([]);
});

test("BR-FUE-05/06: ide makan mengikuti pantangan; kondisi medis tanpa angka", async () => {
  const id = await addRide("a", { moving_time_s: 5400 });
  await withUser(userId, async (trx) => {
    await trx.insertInto("profile").values({ user_id: userId, food_restrictions: ["singkong"] }).execute();
    await trx.insertInto("screening").values({ user_id: userId, questionnaire_version: "1", answers: "{}", result: "aman", has_medical_condition: true }).execute();
  });
  const { fueling } = await loadInsight(userId, id, NOW);
  expect(fueling).toMatchObject({ medical: true, carbs: null });
  expect(fueling.recoveryIdeas).toEqual(expect.not.arrayContaining(["Singkong kukus"]));
});

test("isolasi: ride pengguna lain, lari, dan id asal → tidak ditemukan", async () => {
  const id = await addRide("a");
  const run = await addRide("lari", { is_cycling: false, ride_kind: null });
  const other = await createTestUser();
  users.push(other);
  await expect(loadInsight(other, id, NOW)).rejects.toBeInstanceOf(RideNotFoundError);
  await expect(saveRpe(other, id, "pas")).rejects.toBeInstanceOf(RideNotFoundError);
  await expect(loadInsight(userId, run, NOW)).rejects.toBeInstanceOf(RideNotFoundError);
});

/** 60 menit, 15 menit di tengahnya tanpa detak; zona sampai 7 seperti intervals.icu. */
const HOLE = { hr_quality: "rusak", hr_summary: JSON.stringify({ movingS: 3600, zoneS: [540, 1620, 405, 81, 27, 0, 27], aboveTarget: [], inTarget: [], chart: { perMinute: [...Array<number>(20).fill(125), ...Array<null>(15).fill(null), ...Array<number>(25).fill(130)], limits: [114, 133, 152, 170, 175, 180, 190], avgBpm: 128, maxBpm: 171 } }) };

test("BR-INS-06, FR-INS-07: rekaman bolong tetap bergrafik dan berzona, labelnya dari durasi, dan diceritakan coach", async () => {
  const id = await addRide("bolong", HOLE);
  const insight = await loadInsight(userId, id, NOW);
  expect(insight).toMatchObject({
    assessment: { label: "sesuai", timeOnly: true }, limitations: ["15 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat. Sesinya dinilai dari durasi saja."],
  });
  expect(insight.ride.hr?.perMinute.slice(19, 36)).toEqual([125, ...Array<null>(15).fill(null), 130]);
  expect(insight.ride.zones).toEqual([
    { minutes: 9, pct: 20, bpm: { from: null, to: 114 } }, { minutes: 27, pct: 60, bpm: { from: 115, to: 133 } }, { minutes: 7, pct: 15, bpm: { from: 134, to: 152 } },
    { minutes: 1, pct: 3, bpm: { from: 153, to: 170 } }, { minutes: 1, pct: 2, bpm: { from: 171, to: null } },
  ]);
  expect((await loadToday(userId, NOW)).rides[0]).toMatchObject({ hrNote: "15 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat.", hr: { perMinute: expect.arrayContaining([null]) } });
});

test("BR-INS-05/06: ride bebas yang rusak tanpa penilaian; lonjakan disebut lonjakan; MTB dengan sensor pergelangan tetap tanpa zona; ride lama tanpa grafik tetap berzona", async () => {
  const free = await addRide("bebas", { ...HOLE, start_at: new Date("2026-12-23T00:00:00Z"), date_local: "2026-12-23", hr_summary: JSON.stringify({ ...HR, movingS: 3700 }) });
  expect(await loadInsight(userId, free, NOW)).toMatchObject({ assessment: null, limitations: [expect.stringContaining("melonjak tidak wajar")], ride: { hr: null, zones: [{ pct: 17, bpm: null }, { pct: 33 }, { pct: 50 }, { pct: 0 }, { pct: 0 }] } });
  const short = await addRide("sebentar", { ...HOLE, start_at: new Date("2026-12-23T04:00:00Z"), date_local: "2026-12-23", hr_summary: JSON.stringify({ ...HR, zoneS: [0, 20, 0, 0, 0] }) });
  expect(await loadInsight(userId, short, NOW)).toMatchObject({ limitations: [expect.stringContaining("60 menit")], ride: { zones: null } });
  const mtb = await addRide("mtb", { ...HOLE, ride_kind: "mtb" });
  expect(await loadInsight(userId, mtb, NOW)).toMatchObject({ limitations: [expect.stringContaining("Chest strap"), expect.stringContaining("rasa ride")], ride: { hr: null, zones: null, recording: null } });
});

test("kurang dari 5 zona: zona teratas tanpa batas atas; tidak ada yang terekam → null", () => {
  expect(toZoneTimes([60, 0, 180], [120, 140, 160])).toEqual([{ minutes: 1, pct: 25, bpm: { from: null, to: 120 } }, { minutes: 0, pct: 0, bpm: { from: 121, to: 140 } }, { minutes: 3, pct: 75, bpm: { from: 141, to: null } }]);
  expect(toZoneTimes([0, 0, 0, 0, 0], [])).toBeNull();
});
