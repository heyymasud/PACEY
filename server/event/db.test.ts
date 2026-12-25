// Butuh DB termigrasi (009). Selasa 22 Desember 2026; minggu berjalan 21–27 Desember.
import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { AiUnavailableError } from "../ai/client";
import { easeNextHardSession } from "../daily/missed";
import { closeDb, withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { runInLanguage } from "../i18n";
import { isWeekGutted } from "../program/gutted";
import { planWeek } from "../program/index";
import { saveSection } from "../profile";
import { ONBOARDING_DONE } from "../profile/onboarding";
import { loadProgress } from "../progress/view";
import { SESSION_LIBRARY, type SessionKind } from "../rules/program";
import { SessionNotFoundError, SessionStateError } from "../session/errors";
import { moveSession } from "../session/move";
import { addDays } from "../time";
import { loadToday } from "../today";
import { cancelEvent, createEvent, setSafeFinish, updateEvent } from "./index";
import { type EventInput, eventSchema } from "./schema";
import { listEvents, loadEvent } from "./view";

const TODAY = "2026-12-22";
const MONDAY = "2026-12-21";
const wib = (date: string, time = "08:00") => new Date(`${date}T${time}:00+07:00`);
const NOW = wib(TODAY);
const users: string[] = [];
let userId: string;

const event = (over: Partial<EventInput> = {}): EventInput => ({ name: "Gran Fondo Uji", date: "2027-01-12", kind: "gran_fondo", distanceKm: 100, elevationM: null, waterStationsKm: [], route: null, isMain: true, ...over });
const setCtl = (ctl: number, date = TODAY) => withUser(userId, (trx) => trx.insertInto("wellness").values({ user_id: userId, date, ctl, atl: ctl }).execute());
const plan = (now = NOW, weekStart = MONDAY, replan = true) => planWeek(userId, weekStart, { now, replan, generate: async () => { throw new AiUnavailableError("mati"); } });
const sessions = () => withUser(userId, (trx) => trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "category", "duration_min"]).where("status", "in", ["terjadwal", "digeser"]).orderBy("date").execute());
const weekRow = (weekStart: string) => withUser(userId, (trx) => trx.selectFrom("program_week").select(["phase", "week_in_cycle"]).where("week_start", "=", asDate(weekStart)).executeTakeFirst());
/** Minggu program yang sudah lewat, masing-masing satu sesi dengan beban sekitar `minutes`/60 × 50. */
async function addPastWeek(weekStart: string, phase: string, weekInCycle: number, minutes = 360) {
  await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: weekStart, phase, week_in_cycle: weekInCycle, explanation: "x", source: "fallback" }).returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("session").values({ program_week_id: id, user_id: userId, date: addDays(weekStart, 5), kind: "ride_panjang", category: "santai", duration_min: minutes, zone_target: 2, explanation: "x", status: "selesai" }).execute();
  });
}
const addRide = (date: string, values: Record<string, unknown> = {}) => withUser(userId, async (trx) => (await trx.insertInto("activity").values({
  user_id: userId, intervals_id: `r-${date}-${Math.random()}`, start_at: `${date}T00:00:00Z`, date_local: date, type: "Ride", is_cycling: true, ride_kind: "road", moving_time_s: 5 * 3600, load: 250, distance_m: 100_000, processed_at: NOW, ...values,
}).returning("id").executeTakeFirstOrThrow()).id);

beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await saveSection("schedule", userId, { days: [60, 60, 60, 60, 60, 120, 60].map((maxMinutes) => ({ available: true, maxMinutes })), longRideWeekday: 5, rideTime: "05:30" });
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ onboarding_step: ONBOARDING_DONE }).execute());
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

describe("menyimpan event", () => {
  test("RLS: event orang lain tidak terlihat, tidak bisa diubah, dan tidak bisa ditulis atas namanya", async () => {
    const { id } = await createEvent(userId, event(), NOW);
    const other = await createTestUser();
    users.push(other);
    expect((await listEvents(other, NOW)).events).toEqual([]);
    await expect(loadEvent(other, id, NOW)).rejects.toThrow(SessionNotFoundError);
    await expect(updateEvent(other, id, event(), NOW)).rejects.toThrow(SessionNotFoundError);
    await expect(cancelEvent(other, id, NOW)).rejects.toThrow(SessionNotFoundError);
    await expect(withUser(other, (trx) => trx.insertInto("event").values({ user_id: userId, name: "x", date: TODAY, kind: "mtb", distance_km: 10 }).execute())).rejects.toThrow(/row-level security/);
    expect((await listEvents(userId, NOW)).events).toMatchObject([{ id, daysUntil: 21, isMain: true }]);
  });

  test("BR-EVT-01: event utama baru menggantikan yang lama, juga setelah event lama lewat", async () => {
    const first = await createEvent(userId, event(), NOW);
    const second = await createEvent(userId, event({ name: "Kedua", date: "2027-02-14" }), NOW);
    expect((await listEvents(userId, NOW)).events.map(({ id, isMain }) => ({ id, isMain }))).toEqual([{ id: first.id, isMain: false }, { id: second.id, isMain: true }]);
    await updateEvent(userId, first.id, event(), NOW);
    expect((await listEvents(userId, NOW)).events.map(({ isMain }) => isMain)).toEqual([true, false]);
    // Event utama yang sudah lewat tetap tercatat sebagai event utama.
    await createEvent(userId, event({ name: "Ketiga", date: "2027-05-01" }), wib("2027-01-20"));
    expect((await listEvents(userId, wib("2027-01-20"))).events.map(({ isMain }) => isMain)).toEqual([true, false, true]);
  });

  test("yang sudah lewat tidak bisa diubah; tanggal lampau dan yang terlalu jauh ditolak; yang dibatalkan hilang", async () => {
    await expect(createEvent(userId, event({ date: "2026-12-21" }), NOW)).rejects.toThrow(SessionStateError);
    await expect(createEvent(userId, event({ date: "2029-12-21" }), NOW)).rejects.toThrow(SessionStateError);
    const { id } = await createEvent(userId, event(), NOW);
    await expect(updateEvent(userId, id, event(), wib("2027-01-13"))).rejects.toThrow(SessionStateError);
    await cancelEvent(userId, id, NOW);
    await expect(loadEvent(userId, id, NOW)).rejects.toThrow(SessionNotFoundError);
  });

  test("susun ulang hanya bila minggu ini tersentuh", async () => {
    const replans = async (over: Partial<EventInput>, now = NOW) => (await createEvent(userId, event(over), now)).replan;
    expect(await replans({ date: "2027-01-12" })).toBe(false);
    expect(await replans({ date: "2026-12-31" })).toBe(true); // taper 7 hari mulai Kamis ini
    expect(await replans({ date: "2026-12-31", isMain: false })).toBe(false);
    expect(await replans({ date: "2026-12-29", isMain: false })).toBe(true); // Minggu ini sudah hari ringan
    expect(await replans({ date: "2027-01-05", isMain: true }, wib("2026-12-27", "19:30"))).toBe(true); // minggu depan sudah disusun
    const { id } = await createEvent(userId, event({ date: "2026-12-26", isMain: false }), NOW);
    expect((await updateEvent(userId, id, event({ name: "Nama baru", date: "2026-12-26", isMain: false }), NOW)).replan).toBe(false);
    expect((await updateEvent(userId, id, event({ date: "2027-04-01", isMain: false }), NOW)).replan).toBe(true);
    expect((await cancelEvent(userId, id, NOW)).replan).toBe(false);
  });

  test("isian diperiksa: jarak, water station di luar rute, dan ringkasan rute", () => {
    const check = (over: Record<string, unknown>) => eventSchema.safeParse({ ...event(), ...over });
    expect(check({ waterStationsKm: [60, 25, 60] }).data?.waterStationsKm).toEqual([25, 60]);
    expect([check({ waterStationsKm: [120] }), check({ distanceKm: 1 }), check({ name: " " }), check({ route: { profile: Array.from({ length: 500 }, () => ({ km: 1, m: 1 })), climbs: [] } })].map(({ success }) => success)).toEqual([false, false, false, false]);
  });
});

describe("program di sekitar event", () => {
  test("BR-EVT-02: event latihan → harinya tanpa sesi, dua hari sebelumnya ringan, dan sesi tidak bisa digeser ke sana", async () => {
    await setCtl(50);
    await createEvent(userId, event({ date: "2026-12-26", isMain: false }), NOW);
    await plan();
    const rows = await sessions();
    expect(rows.map(({ date }) => date)).toEqual(["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-27"]);
    expect(rows.filter(({ date }) => date >= "2026-12-24").every(({ category, duration_min }) => category !== "berat" && duration_min <= 45)).toBe(true);
    const ride = rows.find(({ kind }) => kind !== "istirahat");
    await expect(moveSession(userId, ride?.id ?? "0", "2026-12-26", NOW)).rejects.toThrow(SessionStateError);
    expect(await loadToday(userId, NOW)).toMatchObject({ event: { name: "Gran Fondo Uji", daysUntil: 4, isPlanReady: false }, week: { events: [{ date: "2026-12-26" }] } });
  });

  test("event besok dan tidak ada sesi lain: minggunya tidak dianggap kosong, jadi tidak disusun ulang terus", async () => {
    await plan(wib("2026-12-26"));
    const { id } = await createEvent(userId, event({ date: "2026-12-27" }), wib("2026-12-26"));
    await plan(wib("2026-12-26"));
    const isGutted = () => withUser(userId, (trx) => isWeekGutted(trx, userId, MONDAY, "2026-12-26"));
    expect(await isGutted()).toBe(false);
    await cancelEvent(userId, id, wib("2026-12-26"));
    expect(await isGutted()).toBe(true); // harinya kembali perlu diisi
  });

  test("BR-EVT-03, FR-EVT-06: taper sebelum event utama, lalu minggu pemulihan dari beban sebelum taper", async () => {
    await setCtl(50);
    // 4 fondasi + 3 bangun; dua minggu terakhir ±300 beban.
    for (let ago = 7; ago >= 1; ago--) await addPastWeek(addDays(MONDAY, -7 * ago), ago > 3 ? "fondasi" : "bangun", ago > 3 ? 8 - ago : 4 - ago);
    await createEvent(userId, event({ date: "2026-12-27" }), wib(MONDAY));
    await plan(wib(MONDAY));
    expect(await weekRow(MONDAY)).toEqual({ phase: "taper", week_in_cycle: 1 });
    const minutes = (await sessions()).reduce((sum, row) => sum + row.duration_min, 0);
    expect(minutes).toBeGreaterThan(0);
    expect((minutes / 60) * 50).toBeLessThanOrEqual(300 * 0.59 + 45); // sedikit di atas karena blok berat berbobot lebih dari Zona 2
    await addRide("2026-12-27");
    await plan(wib("2026-12-28"), "2026-12-28");
    expect(await weekRow("2026-12-28")).toEqual({ phase: "bangun", week_in_cycle: 4 });
    const after = (await sessions()).filter(({ date }) => date >= "2026-12-28");
    expect(after.every(({ category }) => category !== "berat")).toBe(true);
    expect((after.reduce((sum, row) => sum + row.duration_min, 0) / 60) * 50).toBeLessThanOrEqual(300 * 0.6 + 1);
  });

  test("BR-EVT-02: ride event tidak meringankan sesi berat berikutnya sekali lagi", async () => {
    await createEvent(userId, event({ date: TODAY, isMain: false }), NOW);
    const hard = async (date: string, kind: SessionKind) => withUser(userId, async (trx) => {
      const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: MONDAY, phase: "bangun", week_in_cycle: 1, explanation: "x", source: "fallback" }).returning("id").executeTakeFirstOrThrow();
      await trx.insertInto("session").values({ program_week_id: id, user_id: userId, date, kind, category: SESSION_LIBRARY[kind].category, duration_min: 60, zone_target: 3, explanation: "x" }).execute();
    });
    await hard("2026-12-25", "tempo");
    const ride = await addRide(TODAY);
    await withUser(userId, (trx) => easeNextHardSession(trx, userId, ride, TODAY, NOW));
    expect(await sessions()).toMatchObject([{ date: "2026-12-25", kind: "tempo" }]);
  });
});

describe("halaman event", () => {
  test("AC-EVT-01: 100 km dalam 3 minggu → peringatan dengan jarak dan tanggal realistis; pilihan apa pun tidak menaikkan batas", async () => {
    await setCtl(20);
    const { id } = await createEvent(userId, event(), NOW);
    const view = await loadEvent(userId, id, NOW);
    expect(view).toMatchObject({ readiness: { status: "terlalu_singkat", ctl: 20, neededCtl: 36, shorterKm: 75, earliestDate: addDays(TODAY, 42) }, estimateMin: 300, plan: null, result: null });
    expect(view.road?.map(({ stage, date }) => [stage, date])).toEqual([["latihan", TODAY], ["taper", "2027-01-05"], ["event", "2027-01-12"], ["pemulihan", "2027-01-13"]]); // fondasi belum selesai → tanpa puncak
    await setSafeFinish(userId, id, true, NOW);
    expect((await loadEvent(userId, id, NOW)).event.safeFinish).toBe(true);
    await updateEvent(userId, id, event({ distanceKm: 75 }), NOW);
    expect(await loadEvent(userId, id, NOW)).toMatchObject({ event: { safeFinish: false }, readiness: { status: "cukup" } });
  });

  test("AC-EVT-02: rencana hari H tersedia mulai H-3; terkunci → tidak ditampilkan", async () => {
    const { id } = await createEvent(userId, event({ waterStationsKm: [25, 60] }), NOW);
    expect((await loadEvent(userId, id, wib("2027-01-08", "23:59"))).plan).toBeNull();
    const view = await loadEvent(userId, id, wib("2027-01-09", "00:01"));
    expect(view).toMatchObject({ readiness: null, plan: { pacing: [{ part: "awal", fromKm: 0, toKm: 20, zone: 2 }, { toKm: 80 }, { toKm: 100, zone: 3 }], carbLoad: { kind: "porsi", extraPortions: 2 }, fueling: { plan: { medical: false } } } });
    const stops = view.plan?.fueling.plan.carbs?.stops ?? [];
    expect(stops.length).toBeGreaterThan(5);
    expect(stops.every(({ km, minute }) => km === Math.round(minute / 3))).toBe(true); // 20 km/jam
    await withUser(userId, (trx) => trx.updateTable("athlete").set({ locked_reason: "bendera_merah", locked_at: NOW }).execute());
    expect(await loadEvent(userId, id, wib("2027-01-10"))).toMatchObject({ locked: "bendera_merah", plan: null });
  });

  test("BR-FUE-06: kondisi medis → rencana tanpa angka makan", async () => {
    await withUser(userId, (trx) => trx.insertInto("screening").values({ user_id: userId, questionnaire_version: "1", answers: "{}", result: "berisiko", has_medical_condition: true }).execute());
    const { id } = await createEvent(userId, event({ date: "2026-12-24" }), NOW);
    expect((await loadEvent(userId, id, NOW)).plan).toMatchObject({ carbLoad: null, fueling: { plan: { medical: true, carbs: null, drink: { mlPerHour: null } } } });
  });

  test("FR-EVT-06: hasil dibanding event, lencana dan XP; tanpa ride → tidak ada hasil", async () => {
    await plan();
    const { id } = await createEvent(userId, event({ date: "2026-12-24", isMain: false }), NOW);
    const after = wib("2026-12-25");
    expect((await loadEvent(userId, id, after)).result).toBeNull();
    const rideId = await addRide("2026-12-24", { hr_quality: "ok", hr_summary: JSON.stringify({ zoneS: [600, 9000, 4000, 4000, 400] }), distance_m: 95_000 });
    await saveSection("device", userId, { hrSensor: "chest_strap", deviceName: null });
    expect(await loadEvent(userId, id, after)).toMatchObject({ plan: null, readiness: null, road: null, result: { rideId, minutes: 300, km: 95, isFinished: true, pacing: { highMin: 73, isTooHard: true } } });
    expect((await loadProgress(userId, after)).badges.find(({ key }) => key === "event")?.date).toBe("2026-12-24");
    const ledger = await withUser(userId, (trx) => trx.selectFrom("xp_ledger").select(["source_type", "source_id", "xp"]).where((eb) => eb.or([eb("source_id", "=", "event"), eb("source_type", "=", "ride_bebas")])).orderBy("source_type").execute());
    expect(ledger).toEqual([{ source_type: "lencana", source_id: "event", xp: 50 }, { source_type: "ride_bebas", source_id: "2026-12-24", xp: 20 }]);
  });
});

test("pesan penolakan ikut bahasa pengguna", async () => {
  await runInLanguage("en", () => expect(createEvent(userId, event({ date: "2026-12-01" }), NOW)).rejects.toThrow("That event date has passed"));
});
