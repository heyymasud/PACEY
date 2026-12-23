// Onboarding simpan & lanjut (FR-ONB-11, EC-ONB-01). athlete.onboarding_step = layar yang harus dibuka berikutnya.
import { sql, type Transaction } from "kysely";
import { withUser } from "../db";
import type { DB } from "../db/types";
import { prepareSection, type SaveResult, type Section } from "./index";

/** Isi tiap layar (brief onboarding § 3); null = tidak ada data. Skrining dan program punya endpoint sendiri. */
const STEP_SECTIONS = ["language", null, "device", "profile", "screening", "goals", "schedule", "program", null] as const satisfies (Section | "screening" | "program" | null)[];
export const SCREENING_STEP = STEP_SECTIONS.indexOf("screening") + 1;
export const PROGRAM_STEP = STEP_SECTIONS.indexOf("program") + 1;
export const ONBOARDING_DONE = STEP_SECTIONS.length + 1;

/** Layar dilompati, atau skrining/program dikirim lewat jalur yang salah. */
export class OnboardingOrderError extends Error {}

/** Majukan penunjuk layar; layar yang belum dicapai ditolak. Mengisi ulang layar lama tidak memundurkan. */
export async function advanceOnboarding(trx: Transaction<DB>, step: number): Promise<void> {
  const moved = await trx.updateTable("athlete").set({ onboarding_step: sql`greatest(onboarding_step, ${step + 1}::int)` })
    .where("onboarding_step", ">=", step).returning("user_id").executeTakeFirst();
  if (!moved) throw new OnboardingOrderError();
}

export async function saveOnboardingStep(userId: string, step: number, data: unknown): Promise<SaveResult> {
  const section = STEP_SECTIONS[step - 1];
  if (section === undefined || section === "screening" || section === "program") throw new OnboardingOrderError();
  const prepared = section && (await prepareSection(section, data));
  await withUser(userId, async (trx) => {
    await advanceOnboarding(trx, step);
    await prepared?.save(trx, userId);
  });
  return prepared?.result ?? {};
}

export async function isOnboardingDone(userId: string): Promise<boolean> {
  const row = await withUser(userId, (trx) => trx.selectFrom("athlete").select("onboarding_step").executeTakeFirst());
  return row !== undefined && row.onboarding_step >= ONBOARDING_DONE;
}
