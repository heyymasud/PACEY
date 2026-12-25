// Job insight.write: AI menulis ulasan ride; gagal → kalimat bawaan tetap tampil dan dicoba lagi (arsitektur § 5; NFR-REL-02, FR-INS-01).
import { t } from "../i18n";
import type { PgBoss } from "pg-boss";
import { AiUnavailableError, generateJson, getModel, type GenerateJson } from "../ai/client";
import { draftInsight } from "../ai/insight";
import type { InsightDraft } from "../ai/insight-check";
import { buildInsightPrompt } from "../ai/insight-prompt";
import { readVoice, type Voice } from "../ai/voice";
import { getNumberConfig } from "../config";
import { lockAthlete, withUser } from "../db";
import { enqueueForUser, JOBS } from "../jobs";
import { logger } from "../logger";
import type { InsightFacts } from "../rules/insight";
import { readInsightFacts } from "./facts";

const AI_TIMEOUT_MS = 90_000;
const RETRY_DELAY_MS = 30 * 60_000;
const QUICK_RETRIES = 3;
const FINAL_ATTEMPT = QUICK_RETRIES + 1;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
/** Fakta berubah saat AI menulis (rasa ride diisi, ride kedua masuk): tulis ulang, paling banyak sebanyak ini. */
const MAX_REWRITES = 3;

export const INSIGHT_NOTIFICATION = "analisa_ride";
export const insightUrl = (activityId: string) => `/insight/${activityId}`;

const enqueueInsight = (boss: PgBoss, userId: string, slot: string, data: { activityId: string; attempt: number }, startAfter?: Date) =>
  enqueueForUser(boss, JOBS.insight, userId, slot, data, startAfter && { startAfter });

/** Semua ulasan yang belum ditulis; antrean yang pernah hilang ikut terkejar. */
export async function enqueuePendingInsights(boss: PgBoss, userId: string): Promise<void> {
  const rows = await withUser(userId, (trx) => trx.selectFrom("insight").select(["activity_id", "updated_at"]).where("status", "=", "pending").execute());
  // Slot memuat waktu perubahan: perubahan baru tidak tertolak oleh job lama yang hampir selesai.
  for (const { activity_id: activityId, updated_at } of rows) await enqueueInsight(boss, userId, `${activityId}:0:${updated_at.getTime()}`, { activityId, attempt: 0 });
}

const readPending = (userId: string, activityId: string) => withUser(userId, async (trx) => {
  const row = await trx.selectFrom("insight").select("status").where("activity_id", "=", activityId).executeTakeFirst();
  const facts = row?.status === "pending" ? (await readInsightFacts(trx, activityId))?.facts : null;
  return facts ? { facts, voice: await readVoice(trx) } : null;
});

async function draft(userId: string, { facts, voice }: { facts: InsightFacts; voice: Voice }, generate: GenerateJson): Promise<InsightDraft | null> {
  try {
    return await draftInsight(facts, { userId, voice, signal: AbortSignal.timeout(AI_TIMEOUT_MS), generate });
  } catch (error) {
    if (!(error instanceof AiUnavailableError)) throw error;
    logger.warn({ userId, reason: error.message }, "AI insight tidak tersedia, memakai cadangan");
    return null;
  }
}

/** Simpan hanya bila faktanya masih sama dengan yang dibaca AI. */
async function saveDraft(userId: string, activityId: string, written: InsightDraft, facts: InsightFacts): Promise<boolean> {
  const model = await getModel("insight");
  return withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const current = await readInsightFacts(trx, activityId);
    if (!current || buildInsightPrompt(current.facts) !== buildInsightPrompt(facts)) return false;
    await trx.updateTable("insight").set({ status: "ai_ok", sections: JSON.stringify(written), model, updated_at: new Date() }).where("activity_id", "=", activityId).execute();
    return true;
  });
}

async function write(userId: string, activityId: string, generate: GenerateJson): Promise<"selesai" | "gagal"> {
  for (let i = 0; i < MAX_REWRITES; i++) {
    const pending = await readPending(userId, activityId);
    if (!pending) return "selesai"; // sudah ditulis, atau ride-nya dihapus
    const written = await draft(userId, pending, generate);
    if (!written) return "gagal";
    if (await saveDraft(userId, activityId, written, pending.facts)) return "selesai";
  }
  return "gagal";
}

/** Sekali per ride, juga saat AI gagal: label dan datanya sudah bisa dibaca. */
async function notifyOnce(userId: string, activityId: string, now: Date): Promise<void> {
  const oldest = new Date(now.getTime() - (await getNumberConfig("ins.notify_max_age_days")) * DAY_MS);
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const ride = await trx.selectFrom("activity").select("id").where("id", "=", activityId).where("is_cycling", "=", true).where("start_at", ">=", oldest).executeTakeFirst();
    const url = insightUrl(activityId);
    const sent = await trx.selectFrom("notification").select("id").where("kind", "=", INSIGHT_NOTIFICATION).where("url", "=", url).executeTakeFirst();
    if (!ride || sent) return;
    await trx.insertInto("notification").values({ user_id: userId, kind: INSIGHT_NOTIFICATION, title: t("Ulasan ride-mu siap"), body: t("Lihat hasilnya dan satu hal yang bisa diperbaiki."), url }).execute();
  });
}

export type WriteOptions = { generate?: GenerateJson; now?: Date };

export async function writeInsight(boss: PgBoss, userId: string, { activityId, attempt }: { activityId: string; attempt: number }, { generate = generateJson, now = new Date() }: WriteOptions = {}): Promise<void> {
  const outcome = await write(userId, activityId, generate);
  if (outcome === "gagal" && attempt < FINAL_ATTEMPT) {
    const delayMs = attempt < QUICK_RETRIES ? RETRY_DELAY_MS : (await getNumberConfig("ai.final_retry_h")) * HOUR_MS;
    const next = attempt + 1;
    await enqueueInsight(boss, userId, `${activityId}:${next}`, { activityId, attempt: next }, new Date(now.getTime() + delayMs));
  } else if (outcome === "gagal") {
    await withUser(userId, (trx) => trx.updateTable("insight").set({ status: "fallback", updated_at: now }).where("activity_id", "=", activityId).where("status", "=", "pending").execute());
  }
  await notifyOnce(userId, activityId, now);
}
