// Butuh DB termigrasi (008). Minggu program Senin 21 – Minggu 27 Desember 2026.
import { afterAll, beforeEach, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { endPause, startPause } from "../program/pause";
import { replaceSession, SAFETY_CAUSE } from "../session/apply";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { addDays } from "../time";
import { loadToday } from "../today";
import { announceMonthReport, loadMonthReport, loadProgress, saveProgressChoice } from "./view";
import { syncProgress } from "./index";

const MONDAY = "2026-12-21";
const wib = (date: string, time = "12:00") => new Date(`${date}T${time}:00+07:00`);
const WEDNESDAY = wib("2026-12-23");
const users: string[] = [];
let userId: string;

/** Satu minggu: Selasa, Kamis, Sabtu, dan Minggu sesi; sisanya istirahat. Hari ber-label = sudah dijalani dan dinilai. */
async function planWeek(weekStart: string, label: string | null, owner = userId): Promise<Map<string, string>> {
  return withUser(owner, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: owner, week_start: weekStart, phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 }).returning("id").executeTakeFirstOrThrow();
    const rows = await trx.insertInto("session").values(Array.from({ length: 7 }, (_, day) => {
      const isRide = [1, 3, 5, 6].includes(day);
      return { program_week_id: id, user_id: owner, date: addDays(weekStart, day), kind: isRide ? "endurance" : "istirahat", category: isRide ? "santai" : "istirahat", duration_min: isRide ? 60 : 0, zone_target: isRide ? 2 : null, explanation: "x", blocks: "[]", status: isRide && label ? "selesai" : "terjadwal" };
    })).returning(["id", dateText("date").as("date"), "category"]).execute();
    if (label) await trx.insertInto("session_assessment").values(rows.filter(({ category }) => category !== "istirahat").map((row) => ({ user_id: owner, session_id: row.id, label, duration_ratio: 1, computed: "{}", rules_version: "uji" }))).execute();
    return new Map(rows.map((row) => [row.date, row.id]));
  });
}
const addRide = (date: string, values: { load?: number; distance_m?: number } = {}) => withUser(userId, (trx) => trx.insertInto("activity").values({
  user_id: userId, intervals_id: `r-${date}-${Math.random()}`, start_at: `${date}T00:00:00Z`, date_local: date, type: "Ride", is_cycling: true, ride_kind: "road", moving_time_s: 3600, load: 40, distance_m: 20_000, processed_at: WEDNESDAY, ...values,
}).execute());
const ledger = () => withUser(userId, (trx) => trx.selectFrom("xp_ledger").select(["source_type", "source_id", "xp", "created_at"]).orderBy("source_type").orderBy("source_id").execute());
const xpBy = async (source: string) => (await ledger()).filter((row) => row.source_type === source).reduce((sum, { xp }) => sum + xp, 0);
const notices = () => withUser(userId, (trx) => trx.selectFrom("notification").select(["kind", "url"]).orderBy("id").execute());
const mission = async (kind: string, now: Date) => (await loadProgress(userId, now)).missions.find((row) => row.kind === kind);

beforeEach(async () => {
  users.push((userId = await createTestUser()));
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("AC-GAM-01, FR-GAM-06: riwayat 8 minggu → XP, lencana, dan tier dihitung mundur; diulang tidak mengubah apa pun", async () => {
  for (let week = 1; week <= 8; week += 1) await planWeek(addDays(MONDAY, -7 * week), "sesuai");
  await planWeek(MONDAY, null);
  await syncProgress(userId, WEDNESDAY);
  // 8 minggu × (4×100 + 3×30 + 150) + istirahat Senin ini 30 + lencana sesi pertama & 4 minggu konsisten.
  expect((await ledger()).reduce((sum, { xp }) => sum + xp, 0)).toBe(8 * 640 + 30 + 100);
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ tier: 3, seenTier: 1, xp: 5250, hasProgram: true });
  expect(await notices()).toEqual([{ kind: "tier", url: "/progres" }]);
  const before = await ledger();
  await syncProgress(userId, WEDNESDAY);
  expect(await ledger()).toEqual(before);
  expect(await notices()).toHaveLength(1);
});

test("EC-GAM-01, BR-GAM-04: penilaian dikoreksi → XP ikut turun, tier tetap", async () => {
  await planWeek(addDays(MONDAY, -14), "sesuai");
  const ids = await planWeek(addDays(MONDAY, -7), "sesuai");
  await syncProgress(userId, WEDNESDAY);
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ tier: 2, xp: 1330 });
  await withUser(userId, async (trx) => {
    await trx.updateTable("session_assessment").set({ label: "sebagian" }).execute();
    await trx.updateTable("session").set({ status: "terlewat" }).where("id", "=", ids.get("2026-12-20") ?? "").execute();
  });
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ tier: 2, xp: 7 * 60 + 6 * 30 + 150 + 50 });
  expect(await notices()).toHaveLength(1);
});

test("AC-GAM-02, BR-GAM-03: ride bebas maks sekali sehari; ride berat di hari istirahat → tanpa XP istirahat", async () => {
  const ids = await planWeek(MONDAY, null);
  await withUser(userId, (trx) => trx.updateTable("session").set({ kind: "tempo", category: "berat", zone_target: 3, blocks: JSON.stringify([{ minutes: 20, zone: 3 }]) }).where("id", "=", ids.get("2026-12-24") ?? "").execute());
  await addRide("2026-12-21", { load: 10 });
  await addRide("2026-12-21", { load: 10 });
  await syncProgress(userId, WEDNESDAY);
  expect([await xpBy("ride_bebas"), await xpBy("istirahat")]).toEqual([20, 30]);
  await addRide("2026-12-21", { load: 120 });
  // Sesi beratnya lalu diringankan karena ride itu: ride-nya tetap ride berat.
  await withUser(userId, (trx) => trx.updateTable("session").set({ status: "diganti" }).where("id", "=", ids.get("2026-12-24") ?? "").execute());
  await syncProgress(userId, WEDNESDAY);
  expect([await xpBy("ride_bebas"), await xpBy("istirahat")]).toEqual([20, 0]);
});

test("BR-PRG-05: sesi terlewat yang dipindah dihitung sekali; ganti menjadi istirahat pilihan sendiri tetap dihitung bolong", async () => {
  const ids = await planWeek(MONDAY, "sesuai");
  const set = (values: { status: string }, day: string) => withUser(userId, (trx) => trx.updateTable("session").set(values).where("id", "=", ids.get(day) ?? "").execute());
  await set({ status: "terlewat" }, "2026-12-22");
  await set({ status: "diganti" }, "2026-12-23");
  await withUser(userId, async (trx) => {
    const { program_week_id } = await trx.selectFrom("session").select("program_week_id").limit(1).executeTakeFirstOrThrow();
    const { id } = await trx.insertInto("session").values({ program_week_id, user_id: userId, date: "2026-12-23", kind: "endurance", category: "santai", duration_min: 60, zone_target: 2, explanation: "x", status: "selesai", cause: "terlewat", replaces_session_id: ids.get("2026-12-22") ?? null }).returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("session_assessment").values({ user_id: userId, session_id: id, label: "sesuai", duration_ratio: 1, computed: "{}", rules_version: "uji" }).execute();
  });
  const nextMonday = wib("2026-12-28");
  await syncProgress(userId, nextMonday);
  expect([await xpBy("sesi"), await xpBy("minggu_penuh")]).toEqual([400, 150]);
  await set({ status: "diganti" }, "2026-12-24");
  await withUser(userId, async (trx) => {
    const { program_week_id } = await trx.selectFrom("session").select("program_week_id").limit(1).executeTakeFirstOrThrow();
    await trx.insertInto("session").values({ program_week_id, user_id: userId, date: "2026-12-24", kind: "istirahat", category: "istirahat", duration_min: 0, explanation: "x", changed_by: "pengguna", replaces_session_id: ids.get("2026-12-24") ?? null }).execute();
  });
  await syncProgress(userId, nextMonday);
  expect([await xpBy("sesi"), await xpBy("minggu_penuh")]).toEqual([300, 0]);
});

test("FR-GAM-03: misi dibuat sekali per minggu, hasil selesai tidak dicabut, sesi batal karena sakit menurunkan target", async () => {
  const ids = await planWeek(MONDAY, null);
  expect(await mission("sesi", wib(MONDAY, "00:01"))).toEqual({ kind: "sesi", status: "aktif", count: 0, target: 3 });
  const ride = (day: string) => withUser(userId, async (trx) => {
    await trx.updateTable("session").set({ status: "selesai" }).where("id", "=", ids.get(day) ?? "").execute();
    await trx.insertInto("session_assessment").values({ user_id: userId, session_id: ids.get(day) ?? "", label: "sesuai", duration_ratio: 1, computed: "{}", rules_version: "uji" }).execute();
  });
  await ride("2026-12-22");
  await ride("2026-12-24");
  expect(await mission("sesi", wib("2026-12-24"))).toMatchObject({ status: "aktif", count: 2 });
  expect(await mission("ride_panjang", wib("2026-12-24"))).toMatchObject({ status: "selesai" });
  await withUser(userId, (trx) => replaceSession(trx, ids.get("2026-12-26") ?? "", { kind: "istirahat", durationMin: 0, zoneTarget: null, blocks: [], explanation: "x" }, { changedBy: "sistem", cause: SAFETY_CAUSE, now: wib("2026-12-24") }));
  expect(await mission("sesi", wib("2026-12-24"))).toMatchObject({ status: "selesai", count: 2, target: 2 });
  await withUser(userId, (trx) => trx.deleteFrom("session_assessment").execute());
  expect(await mission("sesi", wib("2026-12-25"))).toMatchObject({ status: "selesai", target: 2 });
  await planWeek("2026-12-28", null);
  await syncProgress(userId, wib("2026-12-28", "00:01"));
  const weeks = await withUser(userId, (trx) => trx.selectFrom("mission").select([dateText("week_start").as("week"), "kind", "status"]).execute());
  expect(weeks.filter(({ week }) => week === "2026-12-28")).toHaveLength(3);
  expect(weeks.filter(({ week, status }) => week === MONDAY && status === "aktif")).toEqual([]);
});

test("BR-PRG-08: menjeda program tidak memberi bonus minggu penuh atau misi, juga setelah dilanjutkan", async () => {
  await planWeek(MONDAY, null);
  await syncProgress(userId, wib(MONDAY, "00:01"));
  await withUser(userId, async (trx) => {
    const { id } = await trx.updateTable("session").set({ status: "selesai" }).where("date", "=", asDate("2026-12-22")).returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("session_assessment").values({ user_id: userId, session_id: id, label: "sesuai", duration_ratio: 1, computed: "{}", rules_version: "uji" }).execute();
  });
  const total = async () => (await ledger()).filter(({ source_type }) => source_type === "misi" || source_type === "minggu_penuh").length;
  await syncProgress(userId, WEDNESDAY);
  const before = await total();
  await startPause(userId, "sakit", WEDNESDAY);
  await syncProgress(userId, WEDNESDAY);
  await endPause(userId, wib("2026-12-28"));
  await syncProgress(userId, wib("2026-12-28"));
  expect(await total()).toBe(before);
  expect((await withUser(userId, (trx) => trx.selectFrom("mission").select("status").where("kind", "=", "sesi").execute()))).toEqual([{ status: "dilewati" }]);
});

test("program berhenti → tanpa misi baru; belum ada program → tier 1 tanpa XP", async () => {
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ hasProgram: false, tier: 1, xp: 0, missions: [], lastMonth: null });
  await planWeek(MONDAY, null);
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ locked_reason: "skrining", locked_at: WEDNESDAY }).execute());
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ isStopped: true, missions: [] });
});

test("AC-GAM-03: 6 minggu tanpa gowes → tier tetap, penurunan kebugaran disebut", async () => {
  await planWeek(addDays(MONDAY, -49), "sesuai");
  await planWeek(addDays(MONDAY, -56), "sesuai");
  await syncProgress(userId, wib(addDays(MONDAY, -42)));
  await addRide("2026-11-09");
  await withUser(userId, (trx) => trx.insertInto("wellness").values([{ user_id: userId, date: "2026-11-09", ctl: 42 }, { user_id: userId, date: "2026-12-23", ctl: 16 }]).execute());
  expect(await loadProgress(userId, WEDNESDAY)).toMatchObject({ tier: 2, away: { from: 42, to: 16 } });
});

test("pilihan avatar dan perayaan tier; kartu di Hari ini memakai angka yang sama", async () => {
  await planWeek(addDays(MONDAY, -7), "sesuai");
  await planWeek(addDays(MONDAY, -14), "sesuai");
  await syncProgress(userId, WEDNESDAY);
  await saveProgressChoice(userId, { gender: "wanita" });
  await saveProgressChoice(userId, { seenTier: 6 }); // tidak boleh melewati tier yang sudah dicapai
  const progress = await loadProgress(userId, WEDNESDAY);
  expect(progress).toMatchObject({ gender: "wanita", tier: 2, seenTier: 2 });
  expect((await loadToday(userId, WEDNESDAY)).progress).toMatchObject({ gender: "wanita", tier: 2, xp: progress.xp });
});

test("FR-GAM-05: rapor hanya untuk bulan yang sudah selesai sejak program pertama; notifikasinya sekali", async () => {
  for (const week of ["2026-11-02", "2026-11-09", "2026-11-16"]) await planWeek(week, "sesuai");
  await addRide("2026-11-03", { distance_m: 52_400 });
  await addRide("2026-11-30");
  await addRide("2026-12-01");
  const firstOfMonth = wib("2026-12-01", "08:00");
  await syncProgress(userId, firstOfMonth);
  expect(await loadMonthReport(userId, "2026-11", firstOfMonth)).toMatchObject({ rides: 2, km: 72, minutes: 120, longestKm: 52, weeks: { consistent: 3, total: 3 }, badges: ["sesi_pertama", "ride_jauh"], proof: { proofs: [] } });
  expect(await loadMonthReport(userId, "2026-10", firstOfMonth)).toBeNull();
  expect(await loadMonthReport(userId, "2026-12", firstOfMonth)).toBeNull();
  await announceMonthReport(userId, firstOfMonth);
  await announceMonthReport(userId, firstOfMonth);
  expect((await notices()).filter(({ kind }) => kind === "rapor_bulanan")).toEqual([{ kind: "rapor_bulanan", url: "/rapor/2026-11" }]);
});

test("isolasi: XP, avatar, misi, dan lencana pengguna lain tidak terlihat dan tidak bisa ditulis", async () => {
  await planWeek(addDays(MONDAY, -7), "sesuai");
  await planWeek(MONDAY, null);
  await syncProgress(userId, WEDNESDAY);
  const other = await createTestUser();
  users.push(other);
  for (const table of ["xp_ledger", "avatar_state", "mission", "badge"] as const) {
    expect((await withUser(userId, (trx) => trx.selectFrom(table).select("user_id").execute())).length).toBeGreaterThan(0);
    expect(await withUser(other, (trx) => trx.selectFrom(table).select("user_id").execute())).toEqual([]);
  }
  const forbidden = /row-level security/;
  await expect(withUser(other, (trx) => trx.insertInto("xp_ledger").values({ user_id: userId, source_type: "sesi", source_id: "x", xp: 1, date_local: MONDAY }).execute())).rejects.toThrow(forbidden);
  await expect(withUser(other, (trx) => trx.insertInto("avatar_state").values({ user_id: userId }).execute())).rejects.toThrow(forbidden);
  await expect(withUser(other, (trx) => trx.insertInto("mission").values({ user_id: userId, week_start: asDate(MONDAY), kind: "sesi", target: 1 }).execute())).rejects.toThrow(forbidden);
  await expect(withUser(other, (trx) => trx.insertInto("badge").values({ user_id: userId, badge_key: "x", earned_on: MONDAY }).execute())).rejects.toThrow(forbidden);
});
