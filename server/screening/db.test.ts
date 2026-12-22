// Butuh DB termigrasi.
import { afterAll, beforeEach, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import { loadSettings } from "../profile";
import { OnboardingOrderError, SCREENING_STEP } from "../profile/onboarding";
import { SCREENING_QUESTIONS, type ScreeningAnswers } from "../rules/screening";
import { confirmDoctorClearance, submitScreening } from "./index";

const NOW = new Date("2026-12-23T03:00:00Z"); // Rabu 10.00 WIB
const users: string[] = [];
let userId: string;

const answers = (yes: string[] = []) => Object.fromEntries(SCREENING_QUESTIONS.map((q) => [q, yes.includes(q)])) as ScreeningAnswers;
const setAthlete = (values: { onboarding_step?: number; locked_reason?: string; locked_at?: Date }) => withUser(userId, (trx) => trx.updateTable("athlete").set(values).execute());

beforeEach(async () => {
  users.push((userId = await createTestUser()));
  await setAthlete({ onboarding_step: SCREENING_STEP });
});
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("semua tidak → aman, tidak terkunci, lanjut ke layar berikutnya", async () => {
  expect(await submitScreening(userId, answers(), NOW)).toBe("aman");
  expect(await loadSettings(userId)).toMatchObject({ locked: null, onboardingStep: SCREENING_STEP + 1, screening: { result: "aman" } });
});

test("AC-ONB-02: satu ya mengunci program dan membatalkan sesi mendatang; izin dokter membukanya", async () => {
  await withUser(userId, async (trx) => {
    const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "fondasi", week_in_cycle: 1, explanation: "uji", source: "fallback" }).returning("id").executeTakeFirstOrThrow();
    const session = { user_id: userId, program_week_id: id, kind: "endurance", category: "santai", duration_min: 60, zone_target: 2, explanation: "uji" };
    await trx.insertInto("session").values([{ ...session, date: "2026-12-22" }, { ...session, date: "2026-12-23" }, { ...session, date: "2026-12-24", status: "selesai" }]).execute();
  });
  expect(await submitScreening(userId, answers(["kronis_obat"]), NOW)).toBe("berisiko");
  expect(await loadSettings(userId)).toMatchObject({ locked: "skrining", onboardingStep: SCREENING_STEP + 1, screening: { result: "berisiko", doctorCleared: false } });
  const statuses = await withUser(userId, (trx) => trx.selectFrom("session").select("status").orderBy("date").execute());
  expect(statuses.map((s) => s.status)).toEqual(["terjadwal", "dibatalkan", "selesai"]);

  await confirmDoctorClearance(userId, NOW);
  expect(await loadSettings(userId)).toMatchObject({ locked: null, screening: { doctorCleared: true } });
  const saved = await withUser(userId, (trx) => trx.selectFrom("screening").select(["doctor_cleared_at", "questionnaire_version", "has_medical_condition"]).executeTakeFirstOrThrow());
  expect(saved).toEqual({ doctor_cleared_at: NOW, questionnaire_version: "1", has_medical_condition: true }); // EC-SAF-02: tercatat dengan tanggal
});

test("mengisi ulang dengan jawaban aman tidak membuka kunci", async () => {
  await submitScreening(userId, answers(["nyeri_dada"]), NOW);
  await submitScreening(userId, answers(), NOW);
  expect((await loadSettings(userId)).locked).toBe("skrining");
});

test("bendera merah tidak ditimpa skrining; satu konfirmasi membuka keduanya (BR-PRG-12)", async () => {
  await setAthlete({ locked_reason: "bendera_merah", locked_at: NOW });
  await withUser(userId, (trx) => trx.insertInto("safety_alert").values({ user_id: userId, date: "2026-12-23", level: "merah" }).execute());
  await submitScreening(userId, answers(["nyeri_dada"]), NOW);
  expect((await loadSettings(userId)).locked).toBe("bendera_merah");
  await confirmDoctorClearance(userId, NOW);
  expect(await loadSettings(userId)).toMatchObject({ locked: null, screening: { doctorCleared: true } });
  expect(await withUser(userId, (trx) => trx.selectFrom("safety_alert").select("resolved_at").execute())).toEqual([{ resolved_at: NOW }]);
});

test("skrining sebelum gilirannya ditolak tanpa menyimpan jawaban", async () => {
  await setAthlete({ onboarding_step: SCREENING_STEP - 1 });
  await expect(submitScreening(userId, answers(), NOW)).rejects.toThrow(OnboardingOrderError);
  expect((await loadSettings(userId)).screening).toBeNull();
});
