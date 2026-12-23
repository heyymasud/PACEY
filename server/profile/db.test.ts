// Butuh DB termigrasi.
import { afterAll, beforeEach, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { nearestInCity } from "../wilayah";
import { loadSettings, saveSection, UnknownWilayahError } from "./index";
import { ONBOARDING_DONE, OnboardingOrderError, saveOnboardingStep, SCREENING_STEP } from "./onboarding";

const users: string[] = [];
let userId: string;
const known = async () => true;

const profile = { birthYear: 1990, sex: "pria", weightKg: 70.5, heightCm: 170, wilayahCode: "31.71.06.1001", bikes: ["road", "mtb"], vegetarian: true, allergies: ["kacang"], foodRestrictions: ["babi"] };
const schedule = (...minutes: number[]) => ({ days: minutes.map((m) => ({ available: m > 0, maxMinutes: m })), longRideWeekday: 5, rideTime: "16:30" });
const timezone = async () => (await withUser(userId, (trx) => trx.selectFrom("athlete").select("timezone").executeTakeFirstOrThrow())).timezone;

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("pengguna baru: layar 1, semua bagian kosong", async () => {
  expect(await loadSettings(userId)).toMatchObject({ onboardingStep: 1, locked: null, device: null, profile: null, goals: null, schedule: null, screening: null, connection: { status: "belum" } });
});

test("semua bagian tersimpan, terbaca lagi, dan bisa diubah (FR-ONB-12)", async () => {
  await saveSection("profile", userId, profile, known);
  await saveSection("device", userId, { hrSensor: "chest_strap", deviceName: " " });
  await saveSection("goals", userId, { primary: "performa", secondary: "bugar" });
  await saveSection("schedule", userId, schedule(0, 60, 0, 60, 0, 120, 0));
  await saveSection("schedule", userId, schedule(0, 45, 0, 60, 0, 150, 0));
  await saveSection("tone", userId, { tone: "santai" });
  await saveSection("language", userId, { language: "id" });
  expect(await loadSettings(userId)).toMatchObject({
    device: { hrSensor: "chest_strap", deviceName: null },
    goals: { primary: "performa", secondary: "bugar" },
    profile: { birthYear: 1990, weightKg: 70.5, wilayah: { code: "31.71.06.1001", kelurahan: "Menteng" }, bikes: ["road", "mtb"], vegetarian: true, allergies: ["kacang"], foodRestrictions: ["halal"] },
    schedule: { days: [{ available: false, maxMinutes: 0 }, { available: true, maxMinutes: 45 }, {}, {}, {}, { maxMinutes: 150 }, {}], longRideWeekday: 5, rideTime: "16:30" },
  });
});

test("BR-NTF-03: zona waktu ikut kelurahan", async () => {
  await saveSection("profile", userId, { ...profile, wilayahCode: "51.71.01.1001" }, known);
  expect(await timezone()).toBe("Asia/Makassar");
});

test("EC-ONB-02: kelurahan tidak dikenal BMKG → terdekat sekota + pemberitahuan", async () => {
  const [nearest] = await nearestInCity(profile.wilayahCode);
  const result = await saveSection("profile", userId, profile, async (code) => code !== profile.wilayahCode);
  expect(result).toEqual({ wilayahReplaced: { chosen: "Menteng", used: nearest?.kelurahan } });
  expect((await loadSettings(userId)).profile?.wilayah.code).toBe(nearest?.code);
});

test("kelurahan yang tidak ada di tabel ditolak", async () => {
  await expect(saveSection("profile", userId, { ...profile, wilayahCode: "31.71.06.9999" }, known)).rejects.toThrow(UnknownWilayahError);
});

test("AC-ONB-04, BR-PRG-13: ganti jadwal di tengah minggu tidak menyentuh program berjalan", async () => {
  await saveSection("schedule", userId, schedule(0, 60, 0, 60, 0, 120, 0));
  await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "fondasi", week_in_cycle: 1, explanation: "uji", source: "fallback" }).returning("id").executeTakeFirstOrThrow();
    await trx.insertInto("session").values({ user_id: userId, program_week_id: id, date: "2026-12-24", kind: "endurance", category: "santai", duration_min: 60, zone_target: 2, explanation: "uji" }).execute();
  });
  const sessions = () => withUser(userId, (trx) => trx.selectFrom("session").selectAll().execute());
  const before = await sessions();
  await saveSection("schedule", userId, schedule(60, 0, 60, 0, 0, 120, 0));
  await saveSection("goals", userId, { primary: "turun_berat", secondary: null }); // EC-PRG-04
  expect(before).toHaveLength(1);
  expect(await sessions()).toEqual(before);
  expect((await loadSettings(userId)).schedule?.days[3]?.available).toBe(false); // dipakai penyusunan minggu depan
});

test("EC-ONB-01: progres maju per layar, tidak mundur saat layar lama diisi ulang", async () => {
  const step = async () => (await loadSettings(userId)).onboardingStep;
  await saveOnboardingStep(userId, 1, { language: "id" });
  await saveOnboardingStep(userId, 2, null); // AC-ONB-01: koneksi dilewati
  await saveOnboardingStep(userId, 3, { hrSensor: "pergelangan", deviceName: null });
  expect(await step()).toBe(4);
  await saveOnboardingStep(userId, 3, { hrSensor: "armband", deviceName: null });
  expect(await step()).toBe(4);
  expect((await loadSettings(userId)).device?.hrSensor).toBe("armband");
});

test("layar tidak bisa dilompati dan skrining tidak bisa dilewati lewat jalur biasa", async () => {
  await expect(saveOnboardingStep(userId, 3, { hrSensor: "armband", deviceName: null })).rejects.toThrow(OnboardingOrderError);
  expect((await loadSettings(userId)).device).toBeNull();
  await withUser(userId, (trx) => trx.updateTable("athlete").set({ onboarding_step: SCREENING_STEP }).execute());
  await expect(saveOnboardingStep(userId, SCREENING_STEP, null)).rejects.toThrow(OnboardingOrderError);
  await expect(saveOnboardingStep(userId, SCREENING_STEP + 1, { primary: "bugar", secondary: null })).rejects.toThrow(OnboardingOrderError);
  await expect(saveOnboardingStep(userId, ONBOARDING_DONE, null)).rejects.toThrow(OnboardingOrderError);
});
