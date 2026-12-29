// Job insight.write: memilih ulasan ride dari mesin aturan lalu mengabari pengguna (arsitektur § 5; FR-INS-01).
import type { PgBoss } from "pg-boss";
import { getNumberConfig } from "../config";
import { lockAthlete, withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import { t } from "../i18n";
import { enqueueForUser, JOBS } from "../jobs";
import { ensureReview, readReviewFacts } from "./review";

const DAY_MS = 86_400_000;

export const INSIGHT_NOTIFICATION = "analisa_ride";
export const insightUrl = (activityId: string) => `/insight/${activityId}`;

/** Semua ulasan yang belum dipilih, dari ride terlama: pilihan sebelumnya menentukan yang berikutnya. */
export async function enqueuePendingInsights(boss: PgBoss, userId: string): Promise<void> {
  const rows = await withUser(userId, (trx) => trx.selectFrom("insight as i").innerJoin("activity as a", "a.id", "i.activity_id").select(["i.activity_id", "i.updated_at"]).where("i.status", "=", "pending").orderBy("a.start_at").execute());
  // Slot memuat waktu perubahan: perubahan baru tidak tertolak oleh job lama yang hampir selesai.
  for (const { activity_id: activityId, updated_at } of rows) await enqueueForUser(boss, JOBS.insight, userId, `${activityId}:${updated_at.getTime()}`, { activityId });
}

/** Ulasan ride ini dan semua yang lebih lama dan masih menunggu, berurutan. */
async function writePending(userId: string, activityId: string, now: Date): Promise<void> {
  const rows = await withUser(userId, (trx) => trx.selectFrom("insight as i").innerJoin("activity as a", "a.id", "i.activity_id").select("i.activity_id").where("i.status", "=", "pending")
    .where("a.start_at", "<=", (eb) => eb.selectFrom("activity").select("start_at").where("id", "=", activityId)).orderBy("a.start_at").execute());
  for (const { activity_id: id } of rows) {
    await withUser(userId, async (trx) => {
      await lockAthlete(trx);
      const { date: today } = await readLocalClock(trx, now);
      const found = await readReviewFacts(trx, id, today);
      if (found) await ensureReview(trx, id, found.facts);
    });
  }
}

/** Sekali per ride, setelah ulasannya terpilih. */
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

export async function writeInsight(userId: string, activityId: string, now = new Date()): Promise<void> {
  await writePending(userId, activityId, now);
  await notifyOnce(userId, activityId, now);
}
