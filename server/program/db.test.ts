// Butuh DB termigrasi; AI dipalsukan.
import { afterAll, beforeEach, expect, test } from "vitest";
import { AiUnavailableError, type GenerateJson } from "../ai/client";
import { closeDb, withUser } from "../db";
import { dateText } from "../db/dates";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { JOBS } from "../jobs";
import { createFakeBoss } from "../jobs/fake-boss";
import { saveSection } from "../profile";
import { ONBOARDING_DONE, OnboardingOrderError, PROGRAM_STEP } from "../profile/onboarding";
import { addDays } from "../time";
import { loadToday } from "../today";
import { planWeek, runWeeklyPlan } from "./index";
import { completeOnboarding } from "./onboarding";
import { loadWeeklyReport } from "./report";
import { enqueueDuePrograms } from "./schedule";

const WEEK = "2026-12-21";
const WEDNESDAY = new Date("2026-12-23T03:00:00Z"); // 10.00 WIB
const SUNDAY_EVENING = new Date("2026-12-27T12:01:00Z"); // 19.01 WIB
const users: string[] = [];
let userId: string;

const aiDown: GenerateJson = async () => { throw new AiUnavailableError("mati"); };
const session = (weekday: number, kind: string, durationMin: number) => ({ weekday, kind, durationMin, blocks: [], explanation: "Penjelasan AI." });
const answerWith = (review: string | null, ...sessions: object[]): GenerateJson => async ({ schema }) => schema.parse({ explanation: "Minggu dari AI.", review, sessions });
const answer = (...sessions: object[]) => answerWith("Minggu lalu bagus.", ...sessions);

const setAthlete = (values: { onboarding_step?: number; locked_reason?: string | null }) => withUser(userId, (trx) => trx.updateTable("athlete").set({ ...values, ...("locked_reason" in values && { locked_at: values.locked_reason ? WEDNESDAY : null }) }).execute());
const addRide = (date: string, minutes = 60, load: number | null = 50) => withUser(userId, (trx) => trx.insertInto("activity").values({
  user_id: userId, intervals_id: `r-${date}-${minutes}`, start_at: `${date}T00:00:00Z`, date_local: date, type: "Ride", is_cycling: true, ride_kind: "road", moving_time_s: minutes * 60, load,
}).execute());
const readWeeks = () => withUser(userId, (trx) => trx.selectFrom("program_week").select([dateText("week_start").as("start"), "phase", "week_in_cycle", "source", "explanation"]).orderBy("week_start").execute());
const readSessions = (status = "terjadwal") => withUser(userId, (trx) => trx.selectFrom("session").select([dateText("date").as("date"), "kind", "category", "changed_by"]).where("status", "=", status).orderBy("date").execute());

beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await saveSection("goals", userId, { primary: "bugar", secondary: null });
  await saveSection("schedule", userId, { days: [0, 60, 0, 60, 0, 120, 60].map((m) => ({ available: m > 0, maxMinutes: m })), longRideWeekday: 5, rideTime: "05:30" });
  await setAthlete({ onboarding_step: PROGRAM_STEP });
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("AC-ONB-03, BR-PRG-16: tanpa riwayat → kalibrasi santai, sesi mulai hari ini, AI mati → cadangan", async () => {
  expect(await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown })).toBe("tersusun");
  expect(await readWeeks()).toMatchObject([{ start: WEEK, phase: "kalibrasi", week_in_cycle: null, source: "fallback" }]);
  const sessions = await readSessions();
  expect(sessions.map((s) => s.date)).toEqual(["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(sessions.some((s) => s.category === "berat")).toBe(false);
  expect(sessions.find((s) => s.date === "2026-12-26")?.kind).toBe("ride_panjang");
  expect(await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown })).toBe("sudah_ada");
  expect(await readSessions()).toEqual(sessions);
});

test("BR-PRG-16: riwayat ≥4 minggu → langsung fondasi; sudah gowes hari ini → sesi mulai besok", async () => {
  await addRide("2026-11-20");
  await addRide("2026-12-23");
  await completeOnboarding(userId, { now: WEDNESDAY, generate: answer(session(3, "endurance", 60), session(5, "ride_panjang", 60)) });
  expect(await readWeeks()).toMatchObject([{ phase: "fondasi", week_in_cycle: 1, source: "ai", explanation: "Minggu dari AI." }]);
  const sessions = await readSessions();
  expect(sessions[0]).toMatchObject({ date: "2026-12-24", kind: "endurance", changed_by: "ai" });
  expect(await loadWeeklyReport(userId, addDays(WEEK, -7))).toBeNull(); // belum ada minggu yang dilaporkan
});

test("impor riwayat yang belum selesai ditunggu, lalu dianggap belum ada", async () => {
  await withUser(userId, (trx) => trx.insertInto("connection").values({ user_id: userId, method: "api_key", status: "terhubung", token_enc: Buffer.from("x") }).execute());
  const startedAt = Date.now();
  await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown, historyWaitMs: 300 });
  expect(Date.now() - startedAt).toBeGreaterThanOrEqual(300);
  expect(await readWeeks()).toMatchObject([{ phase: "kalibrasi" }]);
});

test("BR-PRG-12: terkunci → tanpa program, onboarding tetap maju; belum sampai layarnya → ditolak", async () => {
  await setAthlete({ locked_reason: "skrining" });
  expect(await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown })).toBe("terkunci");
  expect(await readWeeks()).toEqual([]);
  expect(await withUser(userId, (trx) => trx.selectFrom("athlete").select("onboarding_step").executeTakeFirst())).toEqual({ onboarding_step: PROGRAM_STEP + 1 });
  await setAthlete({ onboarding_step: PROGRAM_STEP - 1 });
  await expect(completeOnboarding(userId, { now: WEDNESDAY })).rejects.toThrow(OnboardingOrderError);
});

test("AC-PRG-03: AI dua kali melanggar → yang tersimpan cadangan yang lolos aturan", async () => {
  await planWeek(userId, WEEK, { now: WEDNESDAY, generate: answer(session(2, "endurance", 60)) }); // Rabu: hari tidak bisa
  expect(await readWeeks()).toMatchObject([{ source: "fallback" }]);
  expect((await readSessions()).find((s) => s.date === "2026-12-23")?.kind).toBe("istirahat");
});

test("BR-NTF-01, UF-05: Minggu 19.00 → minggu depan + laporan + satu notifikasi", async () => {
  await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown });
  expect(await runWeeklyPlan(userId, { now: SUNDAY_EVENING, generate: aiDown })).toBe("onboarding");
  await setAthlete({ onboarding_step: ONBOARDING_DONE });
  await addRide("2026-12-24");
  expect(await runWeeklyPlan(userId, { now: SUNDAY_EVENING, generate: answer(session(1, "endurance", 60)) })).toBe("tersusun");
  expect((await readWeeks()).map((w) => w.start)).toEqual([WEEK, "2026-12-28"]);
  expect(await loadWeeklyReport(userId, WEEK)).toMatchObject({ weekStart: WEEK, source: "ai", content: { rides: 1, minutes: 60, review: "Minggu lalu bagus.", nextWeek: "Minggu dari AI." } });
  expect(await runWeeklyPlan(userId, { now: SUNDAY_EVENING, generate: aiDown })).toBe("sudah_ada");
  expect(await withUser(userId, (trx) => trx.selectFrom("notification").select("kind").execute())).toEqual([{ kind: "laporan_mingguan" }]);
});

test("AI lupa mengulas minggu lalu → laporan tetap terbit dengan ulasan template", async () => {
  await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown });
  await setAthlete({ onboarding_step: ONBOARDING_DONE });
  await addRide("2026-12-24");
  await runWeeklyPlan(userId, { now: SUNDAY_EVENING, generate: answerWith(null, session(1, "endurance", 60)) });
  expect(await loadWeeklyReport(userId, WEEK)).toMatchObject({ source: "ai", content: { review: expect.stringContaining("gowes 1 kali") } });
});

test("terkunci saat AI masih menyusun → tidak disimpan", async () => {
  const lockMeanwhile: GenerateJson = async () => { await setAthlete({ locked_reason: "bendera_merah" }); throw new AiUnavailableError("mati"); };
  expect(await planWeek(userId, WEEK, { now: WEDNESDAY, generate: lockMeanwhile })).toBe("terkunci");
  expect(await readWeeks()).toEqual([]);
});

test("susun ulang: sesi sisa minggu diganti, yang sudah lewat tetap, laporan tidak dibuat", async () => {
  await addRide("2026-11-20");
  await planWeek(userId, WEEK, { now: new Date("2026-12-21T01:00:00Z"), generate: aiDown });
  await setAthlete({ onboarding_step: ONBOARDING_DONE });
  expect(await runWeeklyPlan(userId, { now: WEDNESDAY, replan: true, generate: aiDown })).toBe("tersusun");
  expect((await readSessions()).map((s) => s.date)).toEqual(Array.from({ length: 7 }, (_, i) => addDays(WEEK, i)));
  expect((await readSessions("dibatalkan")).map((s) => s.date)).toEqual(Array.from({ length: 5 }, (_, i) => addDays("2026-12-23", i)));
});

test("kunci membatalkan sisa minggu → tick menyusun ulang tanpa job izin dokter; layar terakhir onboarding ikut", async () => {
  await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown }); // onboarding di layar terakhir
  const cancelAll = () => withUser(userId, (trx) => trx.updateTable("session").set({ status: "dibatalkan" }).where("status", "=", "terjadwal").execute());
  await cancelAll();
  expect(await runWeeklyPlan(userId, { now: WEDNESDAY, replan: true, generate: aiDown })).toBe("tersusun");
  await cancelAll();
  expect(await completeOnboarding(userId, { now: WEDNESDAY, generate: aiDown })).toBe("tersusun");
  await cancelAll();
  await setAthlete({ onboarding_step: ONBOARDING_DONE });
  expect((await loadToday(userId, WEDNESDAY)).week).toBeNull();
  const { boss, sent } = createFakeBoss();
  await enqueueDuePrograms(boss, WEDNESDAY);
  expect(sent.filter((job) => job.data.userId === userId)).toHaveLength(1);
  expect(await runWeeklyPlan(userId, { now: WEDNESDAY, generate: aiDown })).toBe("tersusun");
  expect(await runWeeklyPlan(userId, { now: WEDNESDAY, generate: aiDown })).toBe("sudah_ada");
  expect((await loadToday(userId, WEDNESDAY)).week?.sessions).toHaveLength(5);
});

test("onboarding selesai hari Minggu setelah gowes: penjelasan tidak menyalahkan jadwal", async () => {
  await addRide("2026-12-27");
  await completeOnboarding(userId, { now: SUNDAY_EVENING, generate: aiDown });
  expect((await readWeeks())[0]?.explanation).toContain("Tidak ada hari gowes tersisa");
});

test("tick: hanya pengguna selesai onboarding, tidak terkunci, dan tanpa program minggu itu", async () => {
  const due = async (now: Date) => {
    const { boss, sent } = createFakeBoss();
    await enqueueDuePrograms(boss, now);
    return sent.filter((job) => job.data.userId === userId).map((job) => [job.name, job.data.slot]);
  };
  expect(await due(WEDNESDAY)).toEqual([]);
  await setAthlete({ onboarding_step: ONBOARDING_DONE });
  expect(await due(WEDNESDAY)).toEqual([[JOBS.weeklyPlan, WEEK]]);
  await planWeek(userId, WEEK, { now: WEDNESDAY, generate: aiDown });
  expect(await due(WEDNESDAY)).toEqual([]);
  expect(await due(SUNDAY_EVENING)).toEqual([[JOBS.weeklyPlan, "2026-12-28"]]);
  await setAthlete({ locked_reason: "skrining" });
  expect(await due(SUNDAY_EVENING)).toEqual([]);
});
