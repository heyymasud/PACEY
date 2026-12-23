// Bendera merah: kunci program dan hentikan semua usulan, tanpa AI (BR-SAF-03, BR-PRG-12, UF-09; arsitektur § 3.3d).
import type { Transaction } from "kysely";
import { z } from "zod";
import { getConfig } from "../config";
import { withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { logger } from "../logger";
import type { RedFlagTerms } from "../rules/red-flag";
import { closeOpenSessions } from "../session/apply";

/** Pilihan di tombol "Lapor gejala darurat"; `dikonfirmasi` = menjawab "Ya" pada pertanyaan di chat. */
const RED_FLAG_SYMPTOMS = ["nyeri_dada", "pingsan", "jantung_tidak_teratur", "sesak", "dikonfirmasi"] as const;
export const redFlagSchema = z.object({ symptoms: z.array(z.enum(RED_FLAG_SYMPTOMS)).min(1).max(RED_FLAG_SYMPTOMS.length) });
/** Sinyal untuk gejala yang terbaca dari pesan chat. */
export const CHAT_SIGNAL = "pesan_chat";

const termsSchema = z.object({ jelas: z.array(z.string()).min(1), ragu: z.array(z.string()), abaikan: z.array(z.string()) });
export const loadRedFlagTerms = async (): Promise<RedFlagTerms> => termsSchema.parse(await getConfig("saf.red_flag_terms"));

/** Menimpa kunci skrining: gejala yang sedang dirasakan lebih berat. Dibuka hanya oleh izin dokter. */
export async function lockForRedFlag(trx: Transaction<DB>, userId: string, signals: string[], now: Date): Promise<void> {
  await trx.updateTable("athlete").set({ locked_reason: "bendera_merah", locked_at: now }).execute();
  const { date } = await readLocalClock(trx, now);
  await trx.insertInto("safety_alert").values({ user_id: userId, date, level: "merah", signals, created_at: now }).execute();
  await closeOpenSessions(trx, date, now);
  await trx.updateTable("action_card").set({ status: "expired" }).where("status", "=", "pending").execute();
  logger.warn({ userId }, "bendera merah: program dikunci, AI tidak dipanggil");
}

export async function reportRedFlag(userId: string, { symptoms }: z.infer<typeof redFlagSchema>, now = new Date()): Promise<void> {
  await withUser(userId, (trx) => lockForRedFlag(trx, userId, [...new Set(symptoms)], now));
}
