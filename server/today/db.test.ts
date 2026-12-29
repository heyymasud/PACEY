// Butuh DB termigrasi.
import { afterAll, beforeEach, expect, test } from "vitest";
import { AiUnavailableError } from "../ai/client";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { saveSection } from "../profile";
import { planWeek } from "../program";
import { reevaluateSafety } from "../daily";
import { MISSED_CAUSE, repeatSession } from "../session/apply";
import { saveCheckin } from "../wellness/checkin";
import { loadToday } from "./index";

const NOW = new Date("2026-12-22T00:30:00Z"); // Selasa 07.30 WIB
const TODAY = "2026-12-22";
const users: string[] = [];
let userId: string;

const setWellness = (date: string, values: { ctl?: number; atl?: number; sleep_s?: number; resting_hr?: number }) =>
  withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date, ...values }).execute());
const plan = async () => {
  await saveSection("schedule", userId, { days: Array.from({ length: 7 }, () => ({ available: true, maxMinutes: 60 })), longRideWeekday: 5, rideTime: "05:30" });
  await planWeek(userId, "2026-12-21", { now: NOW, generate: async () => { throw new AiUnavailableError("mati"); } });
};

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("pengguna tanpa data apa pun: kosong yang jujur, bukan 0", async () => {
  expect(await loadToday(userId, NOW)).toMatchObject({ date: TODAY, body: { sleepH: null, restingHr: null, form: null, feeling: null }, trend: [], week: null, alert: null, rides: [], connection: "belum", lastSyncAt: null });
});

test("kondisi tubuh, tren, dan Kesegaran % dengan label", async () => {
  await setWellness("2026-12-21", { ctl: 20, atl: 26 });
  await setWellness(TODAY, { ctl: 20, atl: 24, sleep_s: 24_480, resting_hr: 56 });
  const { body, trend } = await loadToday(userId, NOW);
  expect(body).toMatchObject({ sleepH: 6.8, restingHr: 56, form: { pct: -20, label: "sedikit_lelah" } });
  expect(trend).toEqual([{ date: "2026-12-21", ctl: 20, formPct: -30 }, { date: TODAY, ctl: 20, formPct: -20 }]);
});

test("AC-DAT-03: CTL 0 → Kesegaran tidak tampil dan tidak ada peringatan", async () => {
  await setWellness(TODAY, { ctl: 0, atl: 12 });
  expect(await loadToday(userId, NOW)).toMatchObject({ body: { form: null }, alert: null, trend: [{ ctl: 0, formPct: null }] });
});

test("program minggu: rentang HR dari zona intervals.icu, beban rencana & terjalani", async () => {
  await withUser(userId, (trx) => trx.insertInto("connection").values({ user_id: userId, method: "api_key", status: "terhubung", hr_zones: [140, 156, 163, 174, 193] }).execute());
  await plan();
  await withUser(userId, (trx) => trx.insertInto("activity").values({ user_id: userId, intervals_id: "r1", start_at: NOW, date_local: TODAY, type: "Ride", is_cycling: true, moving_time_s: 3600, distance_m: 21_340, load: 42 }).execute());
  const { week, rides, hrEstimated } = await loadToday(userId, NOW);
  expect(hrEstimated).toBe(false);
  expect(week?.sessions).toHaveLength(6);
  expect(week?.sessions.find((s) => s.zoneTarget === 2)?.hrRange).toEqual({ min: 141, max: 156 });
  expect(week?.load.done).toBe(42);
  expect(week?.load.planned).toBeGreaterThan(0);
  expect(rides).toEqual([{ kind: null, startTime: "07:30", kmh: null, hr: null, hrNote: null, id: expect.any(String), label: null, date: TODAY, minutes: 60, km: 21.3, load: 42 }]);
});

test("jumlah sesi: yang terlewat lalu dibuat ulang dihitung sekali", async () => {
  await plan();
  const before = (await loadToday(userId, NOW)).week;
  const [first] = before?.sessions.filter(({ kind }) => kind !== "istirahat") ?? [];
  if (!first) throw new Error("program tanpa sesi");
  await withUser(userId, async (trx) => {
    await trx.updateTable("session").set({ status: "terlewat" }).where("id", "=", first.id).execute();
    await repeatSession(trx, first.id, "2026-12-27", { kind: "endurance", durationMin: 45, zoneTarget: 2, blocks: [], explanation: "" }, { changedBy: "sistem", cause: MISSED_CAUSE, now: NOW });
  });
  const after = (await loadToday(userId, NOW)).week;
  expect(after?.sessions).toHaveLength((before?.sessions.length ?? 0) + 1);
  expect(after?.sessionCount).toEqual({ done: 0, total: before?.sessionCount.total });
});

test("BR-PRG-16: tanpa zona intervals.icu → perkiraan dari usia, ditandai", async () => {
  await withUser(userId, (trx) => trx.insertInto("profile").values({ user_id: userId, birth_year: 1986 }).execute());
  await plan();
  const { week, hrEstimated } = await loadToday(userId, NOW);
  expect(hrEstimated).toBe(true);
  expect(week?.sessions.find((s) => s.zoneTarget === 2)?.hrRange).toEqual({ min: 109, max: 126 });
});

test("BR-PRG-12: terkunci → tidak ada sesi", async () => {
  await plan();
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ locked_reason: "skrining", locked_at: NOW }).execute());
  expect(await loadToday(userId, NOW)).toMatchObject({ locked: "skrining", week: null });
});

test("FR-DSB-05: check-in tersimpan, bisa diganti, tidak menghapus data intervals.icu; sakit → istirahat", async () => {
  await setWellness(TODAY, { resting_hr: 56 });
  await saveCheckin(userId, { feeling: "segar", illness: null }, NOW);
  expect(await loadToday(userId, NOW)).toMatchObject({ body: { feeling: "segar", restingHr: 56 }, alert: null });
  await saveCheckin(userId, { feeling: "sakit", illness: null }, NOW);
  await reevaluateSafety(userId, { notifyRaise: false, now: NOW });
  expect(await loadToday(userId, NOW)).toMatchObject({ body: { feeling: "sakit" }, alert: { level: "oranye", signals: ["sakit"] } });
});

test("bendera merah lama tetap tampil di atas peringatan hari ini", async () => {
  await withUser(userId, (trx) => trx.insertInto("safety_alert").values([{ user_id: userId, date: "2026-12-10", level: "merah" }, { user_id: userId, date: TODAY, level: "kuning" }]).execute());
  expect((await loadToday(userId, NOW)).alert).toMatchObject({ level: "merah", canOverride: false });
});
