// Pendaftaran handler job di proses worker.
import type { PgBoss } from "pg-boss";
import { loadStatus } from "../account";
import { addHrChart, processActivity } from "../activities";
import { checkInactivity, reevaluateSafety, runEvening, runMorning } from "../daily";
import { IntervalsAuthError, IntervalsDeferredError, NotConnectedError } from "../intervals/errors";
import { enqueueForUser, type JobName, JOBS, ROUTE, type RouteData } from "../jobs";
import { enqueuePendingInsights, writeInsight } from "../insight/write";
import { logger } from "../logger";
import { runWeeklyPlan } from "../program";
import { syncProgress } from "../progress";
import { announceMonthReport } from "../progress/view";
import { sendPending } from "../push";
import { runInLanguage } from "../i18n";
import { fetchWellness, type WellnessReason } from "../wellness";
import { importHistory, pollActivities, reconcileActivities, routeWebhookActivity } from "./index";

export type UserJobData = { userId: string; slot: string; intervalsId?: string; reason?: WellnessReason; replan?: boolean; activityId?: string; attempt?: number };

/** Data tidur dan HR istirahat yang baru masuk langsung dinilai (safety.reevaluate). */
async function runWellness(userId: string, reason: WellnessReason): Promise<void> {
  await fetchWellness(userId, reason);
  await reevaluateSafety(userId, { notifyRaise: true });
}

const HANDLERS: Record<JobName, (boss: PgBoss, data: UserJobData) => Promise<void>> = {
  [JOBS.poll]: (boss, { userId }) => pollActivities(boss, userId),
  [JOBS.reconcile]: async (boss, { userId }) => {
    await enqueuePendingInsights(boss, userId); // dulu, supaya tetap jalan saat koneksinya terputus
    await reconcileActivities(boss, userId);
  },
  [JOBS.importHistory]: (boss, { userId }) => importHistory(boss, userId),
  [JOBS.wellness]: (_boss, { userId, reason }) => runWellness(userId, reason ?? "langsung"),
  [JOBS.process]: async (boss, { userId, intervalsId }) => {
    if (!intervalsId) throw new Error("activity.process tanpa intervalsId");
    await processActivity(userId, intervalsId);
    await enqueuePendingInsights(boss, userId);
  },
  [JOBS.chart]: (_boss, { userId, intervalsId }) => {
    if (!intervalsId) throw new Error("activity.chart tanpa intervalsId");
    return addHrChart(userId, intervalsId);
  },
  [JOBS.insight]: (boss, { userId, activityId, attempt }) => {
    if (!activityId) throw new Error("insight.write tanpa activityId");
    return writeInsight(boss, userId, { activityId, attempt: attempt ?? 0 });
  },
  [JOBS.morning]: (_boss, { userId }) => runMorning(userId),
  [JOBS.evening]: (_boss, { userId }) => runEvening(userId),
  [JOBS.inactivity]: (_boss, { userId }) => checkInactivity(userId),
  [JOBS.progress]: (_boss, { userId }) => syncProgress(userId),
  [JOBS.monthly]: async (_boss, { userId }) => {
    await syncProgress(userId);
    await announceMonthReport(userId);
  },
  [JOBS.push]: async () => {}, // pengirimannya di runUserJob, sama seperti setelah job lain
  [JOBS.weeklyPlan]: async (_boss, { userId, replan }) => {
    logger.info({ userId, outcome: await runWeeklyPlan(userId, { replan }) }, "weekly.plan");
    await reevaluateSafety(userId, { notifyRaise: false }); // sesi baru hari ini tetap mengikuti peringatan yang berlaku
  },
};

/** Job yang tidak boleh hilang saat ditunda. Polling & wellness punya slot berikutnya sendiri. */
const DEFERRABLE: ReadonlySet<JobName> = new Set([JOBS.process, JOBS.chart, JOBS.importHistory, JOBS.reconcile]);

/** Job yang mengubah sesi, ride, atau penilaian. Gagal menghitung XP tidak mengulang job-nya: slot tengah malam menghitung ulang semuanya. */
const MOVES_PROGRESS: ReadonlySet<JobName> = new Set([JOBS.process, JOBS.morning, JOBS.weeklyPlan]);

async function refreshProgress(userId: string): Promise<void> {
  try {
    await syncProgress(userId);
  } catch (err) {
    logger.error({ err, userId }, "XP gagal dihitung");
  }
}

/** Job apa pun bisa menulis notifikasi. Gagal kirim tidak mengulang job-nya. */
async function pushNotifications(userId: string): Promise<void> {
  try {
    await sendPending(userId);
  } catch (err) {
    logger.error({ err, userId }, "push gagal diproses");
  }
}

export async function runUserJob(boss: PgBoss, job: JobName, data: UserJobData, handler = HANDLERS[job]): Promise<void> {
  const { userId, slot } = data;
  // Job yang sudah mengantre saat akunnya dinonaktifkan atau dihapus (BR-ADM-05).
  const { isActive, language } = await loadStatus(userId);
  if (!isActive) return void logger.info({ job, userId }, "job dilewati: akun tidak aktif");
  try {
    await runInLanguage(language, async () => {
      await handler(boss, data);
      if (MOVES_PROGRESS.has(job)) await refreshProgress(userId);
    });
  } catch (error) {
    if (error instanceof IntervalsDeferredError) {
      logger.warn({ job, userId, retryAt: error.retryAt, reason: error.message }, "job ditunda");
      if (!DEFERRABLE.has(job)) return;
      // Slot baru: job ini masih aktif, jadi singletonKey yang sama akan ditolak.
      await enqueueForUser(boss, job, userId, `${slot.split("@")[0]}@${error.retryAt.toISOString()}`, data, { startAfter: error.retryAt });
      return;
    }
    if (error instanceof IntervalsAuthError || error instanceof NotConnectedError) {
      logger.warn({ job, userId, reason: error.message }, "job dilewati: koneksi intervals.icu tidak aktif");
      return; // mengulang tidak membantu sampai pengguna menghubungkan lagi
    }
    throw error;
  } finally {
    await pushNotifications(userId);
  }
}

export async function registerSyncJobs(boss: PgBoss): Promise<void> {
  for (const job of Object.values(JOBS)) {
    await boss.work<UserJobData>(job, async (batch) => {
      for (const { data } of batch) await runUserJob(boss, job, data);
    });
  }
  await boss.work<RouteData>(ROUTE, async (batch) => {
    for (const { data } of batch) await routeWebhookActivity(boss, data);
  });
}
