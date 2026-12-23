// Akhir onboarding: titik awal + program pertama (FR-ONB-09, FR-ONB-10, FR-PRG-11, BR-PRG-16).
import { setTimeout as sleep } from "node:timers/promises";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import { advanceOnboarding, OnboardingOrderError, PROGRAM_STEP } from "../profile/onboarding";
import { type PlanOptions, type PlanOutcome, planWeek } from "./index";
import { mondayOf } from "./week";

/** Jawaban harus kembali sebelum batas 60 detik nginx: tunggu riwayat + AI + simpan. */
const HISTORY_WAIT_MS = 12_000;
const HISTORY_POLL_MS = 1_000;
const AI_TIMEOUT_MS = 40_000;

/** Riwayat menentukan perlu tidaknya kalibrasi. Impor yang belum selesai ditunggu sebentar; lewat itu dianggap belum ada (lebih aman). */
async function waitForHistory(userId: string, waitMs: number): Promise<void> {
  const deadline = Date.now() + waitMs;
  while (Date.now() < deadline) {
    const connection = await withUser(userId, (trx) => trx.selectFrom("connection").select(["status", "history_imported_at"]).executeTakeFirst());
    if (connection?.status !== "terhubung" || connection.history_imported_at) return;
    await sleep(HISTORY_POLL_MS);
  }
}

/** Boleh dipanggil ulang: program yang sudah ada tidak diubah. Terkunci → onboarding tetap lanjut tanpa program (BR-PRG-12). */
export async function completeOnboarding(userId: string, options: PlanOptions & { historyWaitMs?: number } = {}): Promise<PlanOutcome> {
  const { historyWaitMs = HISTORY_WAIT_MS, now = new Date(), ...planOptions } = options;
  const clock = await withUser(userId, async (trx) => {
    const { onboarding_step } = await trx.selectFrom("athlete").select("onboarding_step").executeTakeFirstOrThrow();
    if (onboarding_step < PROGRAM_STEP) throw new OnboardingOrderError();
    return readLocalClock(trx, now);
  });
  await waitForHistory(userId, historyWaitMs);
  // Selalu minggu berjalan, juga Minggu malam: minggu depan disusun weekly.plan pada tick berikutnya.
  const outcome = await planWeek(userId, mondayOf(clock.date), { aiTimeoutMs: AI_TIMEOUT_MS, ...planOptions, now });
  await withUser(userId, (trx) => advanceOnboarding(trx, PROGRAM_STEP));
  return outcome;
}
