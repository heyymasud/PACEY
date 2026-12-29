// Butuh DB termigrasi (005k).
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { AiUnavailableError, type GenerateJson } from "../ai/client";
import type { InsightDraft } from "../ai/insight-check";
import { linkRide } from "../assessment";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveConnection } from "../intervals/connection";
import { JOBS } from "../jobs";
import { createFakeBoss } from "../jobs/fake-boss";
import { loadToday } from "../today";
import { toZoneTimes } from "./facts";
import { loadInsight, RideNotFoundError, saveRpe } from "./index";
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
const answer = (label: InsightDraft["label"], text = "Kamu gowes 60 menit."): InsightDraft => ({ label, assessment: text, good: "Mantap.", improve: "Pelankan di awal." });
const reply = (draft: InsightDraft): GenerateJson => async ({ schema }) => schema.parse(draft);
const down: GenerateJson = async () => { throw new AiUnavailableError("mati"); };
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

test("FR-INS-01/02: kalimat bawaan langsung tampil, lalu diganti ulasan AI; satu notifikasi", async () => {
  const id = await addRide("a");
  expect(await loadInsight(userId, id, NOW)).toMatchObject({
    status: "pending", assessment: { label: "sebagian", planMin: 60, riddenMin: 60, zonePct: 50, soFar: false }, ride: { zoneMin: [10, 20, 30, 0, 0], km: 21.3 },
    fueling: { medical: false, carbs: { gPerHour: 30, totalG: 30 }, recoveryIdeas: ["Singkong kukus", "Ubi kuning kukus", "Kentang kukus"] }, nextSession: { date: "2026-12-24", kind: "ride_panjang" },
  });
  await enqueuePendingInsights(boss, userId);
  expect(sent.map(({ name, data }) => [name, data.activityId, data.attempt])).toEqual([[JOBS.insight, id, 0]]);
  for (let i = 0; i < 2; i++) await writeInsight(boss, userId, { activityId: id, attempt: 0 }, { generate: reply(answer("sebagian")), now: NOW });
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ status: "ai_ok", text: { assessment: "Kamu gowes 60 menit." } });
  expect(await notifications()).toEqual([{ kind: "analisa_ride", title: "Ulasan ride-mu siap", url: `/insight/${id}` }]);
});

test("EC-INS-02: AI mati → notifikasi tetap dikirim, dicoba lagi 3 × 30 menit lalu 12 jam, lalu berhenti", async () => {
  const id = await addRide("a");
  for (let attempt = 0; attempt <= 4; attempt++) await writeInsight(boss, userId, { activityId: id, attempt }, { generate: down, now: NOW });
  expect(sent.map(({ data, options }) => [data.attempt, ((options.startAfter as Date).getTime() - NOW.getTime()) / 60_000])).toEqual([[1, 30], [2, 30], [3, 30], [4, 720]]);
  expect(await notifications()).toHaveLength(1);
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ status: "fallback", assessment: { label: "sebagian" }, text: { improve: expect.stringContaining("turunkan gigi") } });
});

test("FR-INS-04, AC-INS-04: rasa ride mengubah label MTB; ulasan lama tidak dipakai", async () => {
  const id = await addRide("mtb", { ride_kind: "mtb" });
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ assessment: { label: "sebagian", zonePct: null }, ride: { zoneMin: null }, limitations: [expect.stringContaining("Chest strap"), expect.stringContaining("rasa ride")] });
  await writeInsight(boss, userId, { activityId: id, attempt: 0 }, { generate: reply(answer("sebagian")), now: NOW });
  await saveRpe(userId, id, "pas");
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ status: "pending", assessment: { label: "sesuai" }, ride: { rpe: "pas" }, text: { assessment: expect.stringContaining("memenuhi rencana") } });
});

test("rasa ride diisi saat AI menulis: ulasan ditulis ulang dari fakta baru", async () => {
  const id = await addRide("mtb", { ride_kind: "mtb" });
  const prompts: string[] = [];
  const generate: GenerateJson = async ({ user, schema }) => {
    prompts.push(user);
    if (prompts.length === 1) await saveRpe(userId, id, "pas");
    return schema.parse(answer(prompts.length === 1 ? "sebagian" : "sesuai"));
  };
  await writeInsight(boss, userId, { activityId: id, attempt: 0 }, { generate, now: NOW });
  expect(prompts).toHaveLength(2);
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ status: "ai_ok", assessment: { label: "sesuai" } });
});

test("dua ride sehari: hasil sementara, lalu label bersama; ulasan ride pertama ditulis ulang", async () => {
  const half = { moving_time_s: 1800, elapsed_time_s: 1800, hr_quality: "tidak_ada" };
  const first = await addRide("a", half);
  expect((await loadInsight(userId, first, NOW)).assessment).toMatchObject({ riddenMin: 30, soFar: true });
  expect((await loadInsight(userId, first, NOW)).text.improve).not.toContain("sisihkan waktu");
  expect((await loadInsight(userId, first, new Date("2026-12-23T01:00:00Z"))).assessment?.soFar).toBe(false);
  await writeInsight(boss, userId, { activityId: first, attempt: 0 }, { generate: reply(answer("belum_sesuai", "Kamu gowes 30 menit.")), now: NOW });
  await addRide("b", { ...half, start_at: new Date("2026-12-22T10:00:00Z") });
  expect(await loadInsight(userId, first, NOW)).toMatchObject({ status: "pending", dayRides: 2, assessment: { label: "sesuai", riddenMin: 60, soFar: false } });
});

test("ride lain dihapus, menjadi lari, atau rasa yang sama ditap lagi: ulasan mengikuti faktanya", async () => {
  const half = { moving_time_s: 1800, elapsed_time_s: 1800 };
  const [first, second] = [await addRide("a", half), await addRide("b", { ...half, start_at: new Date("2026-12-22T10:00:00Z") })];
  const statuses = () => withUser(userId, async (trx) => (await trx.selectFrom("insight").select(["activity_id", "status"]).orderBy("activity_id").execute()).map((row) => [row.activity_id, row.status]));
  const done = () => withUser(userId, (trx) => trx.updateTable("insight").set({ status: "ai_ok" }).execute());
  await saveRpe(userId, first, "pas");
  await done();
  await saveRpe(userId, first, "pas");
  expect(await statuses()).toEqual([[first, "ai_ok"], [second, "ai_ok"]]);
  await withUser(userId, async (trx) => {
    await trx.updateTable("activity").set({ type: "Run", is_cycling: false }).where("id", "=", second).execute();
    await linkRide(trx, userId, second, NOW);
  });
  expect(await statuses()).toEqual([[first, "pending"]]);
  await writeInsight(boss, userId, { activityId: second, attempt: 0 }, { generate: down, now: NOW });
  expect(await notifications()).toEqual([]);
});

test("BR-INS-08 & riwayat lama: ride bebas tanpa label; sebelum terhubung tidak menunggu coach", async () => {
  const old = await addRide("lama", { start_at: new Date("2026-11-22T00:00:00Z"), date_local: "2026-11-22" });
  expect(await loadInsight(userId, old, NOW)).toMatchObject({ status: null, assessment: null });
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
    assessment: { label: "sesuai", zonePct: null }, limitations: ["15 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat. Sesinya dinilai dari durasi saja."],
    text: { assessment: expect.stringContaining("Dari 45 menit") },
  });
  expect(insight.ride.hr?.perMinute.slice(19, 36)).toEqual([125, ...Array<null>(15).fill(null), 130]);
  expect(insight.ride.zones).toEqual([
    { minutes: 9, pct: 20, bpm: { from: null, to: 114 } }, { minutes: 27, pct: 60, bpm: { from: 115, to: 133 } }, { minutes: 7, pct: 15, bpm: { from: 134, to: 152 } },
    { minutes: 1, pct: 3, bpm: { from: 153, to: 170 } }, { minutes: 1, pct: 2, bpm: { from: 171, to: null } },
  ]);
  expect((await loadToday(userId, NOW)).rides[0]).toMatchObject({ hrNote: "15 menit detak jantungnya tidak terbaca, jadi angkanya mungkin tidak akurat.", hr: { perMinute: expect.arrayContaining([null]) } });
  await writeInsight(boss, userId, { activityId: id, attempt: 0 }, { generate: reply(answer("sesuai", "Dari 45 menit yang detaknya terekam, 27 menit di Zona 2.")), now: NOW });
  expect(await loadInsight(userId, id, NOW)).toMatchObject({ status: "ai_ok", text: { assessment: expect.stringContaining("27 menit di Zona 2") } });
});

test("BR-INS-05/06: ride bebas yang rusak tanpa penilaian; lonjakan disebut lonjakan; MTB dengan sensor pergelangan tetap tanpa zona; ride lama tanpa grafik tetap berzona", async () => {
  const free = await addRide("bebas", { ...HOLE, start_at: new Date("2026-12-23T00:00:00Z"), date_local: "2026-12-23", hr_summary: JSON.stringify({ ...HR, movingS: 3700 }) });
  expect(await loadInsight(userId, free, NOW)).toMatchObject({ assessment: null, limitations: [expect.stringContaining("melonjak tidak wajar")], ride: { hr: null, zones: [{ pct: 17, bpm: null }, { pct: 33 }, { pct: 50 }, { pct: 0 }, { pct: 0 }] } });
  const short = await addRide("sebentar", { ...HOLE, start_at: new Date("2026-12-23T04:00:00Z"), date_local: "2026-12-23", hr_summary: JSON.stringify({ ...HR, zoneS: [0, 20, 0, 0, 0] }) });
  expect(await loadInsight(userId, short, NOW)).toMatchObject({ limitations: [expect.stringContaining("60 menit")], text: { assessment: expect.not.stringContaining("Zona") }, ride: { zones: null } });
  const mtb = await addRide("mtb", { ...HOLE, ride_kind: "mtb" });
  expect(await loadInsight(userId, mtb, NOW)).toMatchObject({ limitations: [expect.stringContaining("Chest strap"), expect.stringContaining("rasa ride")], ride: { hr: null, zones: null, recording: null } });
});

test("kurang dari 5 zona: zona teratas tanpa batas atas; tidak ada yang terekam → null", () => {
  expect(toZoneTimes([60, 0, 180], [120, 140, 160])).toEqual([{ minutes: 1, pct: 25, bpm: { from: null, to: 120 } }, { minutes: 0, pct: 0, bpm: { from: 121, to: 140 } }, { minutes: 3, pct: 75, bpm: { from: 141, to: null } }]);
  expect(toZoneTimes([0, 0, 0, 0, 0], [])).toBeNull();
});
