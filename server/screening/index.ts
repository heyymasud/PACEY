// Skrining, kunci program, dan izin dokter (FR-ONB-06, BR-PRG-12, EC-SAF-02; arsitektur § 6.3).
import { sql } from "kysely";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import { advanceOnboarding, SCREENING_STEP } from "../profile/onboarding";
import { evaluateScreening, SCREENING_VERSION, type ScreeningAnswers } from "../rules/screening";

/**
 * Jawaban aman tidak membuka kunci yang sudah ada: hanya izin dokter yang membukanya (brief onboarding § 4).
 * Bendera merah lebih berat dari skrining, jadi tidak ditimpa.
 */
export async function submitScreening(userId: string, answers: ScreeningAnswers, now = new Date()): Promise<"aman" | "berisiko"> {
  const { result, hasMedicalCondition } = evaluateScreening(answers);
  await withUser(userId, async (trx) => {
    await advanceOnboarding(trx, SCREENING_STEP);
    await trx.insertInto("screening")
      .values({ user_id: userId, questionnaire_version: SCREENING_VERSION, answers: JSON.stringify(answers), result, has_medical_condition: hasMedicalCondition }).execute();
    if (result === "aman") return;
    await trx.updateTable("athlete").set({ locked_reason: "skrining", locked_at: now }).where("locked_reason", "is", null).execute();
    const { date } = await readLocalClock(trx, now);
    await trx.updateTable("session").set({ status: "dibatalkan", updated_at: now }).where("date", ">=", sql<Date>`${date}::date`).where("status", "in", ["terjadwal", "digeser"]).execute();
  });
  return result;
}

/** Satu konfirmasi membuka kunci skrining dan bendera merah sekaligus. Sisa minggu berjalan disusun ulang oleh job weekly.plan. */
export async function confirmDoctorClearance(userId: string, now = new Date()): Promise<void> {
  await withUser(userId, async (trx) => {
    // Urutan kunci baris sama dengan submitScreening: skrining baru yang bersamaan tidak ikut terbuka tanpa tercatat.
    await trx.selectFrom("athlete").select("user_id").forUpdate().execute();
    const latest = trx.selectFrom("screening").select("id").where("result", "=", "berisiko").orderBy("id", "desc").limit(1);
    await trx.updateTable("screening").set({ doctor_cleared_at: now }).where("id", "=", latest).where("doctor_cleared_at", "is", null).execute();
    await trx.updateTable("safety_alert").set({ resolved_at: now }).where("level", "=", "merah").where("resolved_at", "is", null).execute();
    await trx.updateTable("athlete").set({ locked_reason: null, locked_at: null }).execute();
  });
}
