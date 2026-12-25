// Antrean pg-boss (arsitektur § 5). Skema `pgboss` dan antrean dibuat oleh scripts/migrate.ts sebagai app_owner.
import { PgBoss, type SendOptions } from "pg-boss";

export const TICK = "tick";
export const TICK_CRON = "*/5 * * * *";

/** Job per pengguna. */
export const JOBS = {
  poll: "poll.activities",
  reconcile: "reconcile",
  importHistory: "import.history",
  wellness: "wellness.fetch",
  process: "activity.process",
  chart: "activity.chart",
  weeklyPlan: "weekly.plan",
  insight: "insight.write",
  push: "push.send",
  morning: "daily.morning",
  evening: "weather.evening",
  inactivity: "inactivity.check",
  progress: "progress.sync",
  monthly: "progress.monthly",
} as const;
export type JobName = (typeof JOBS)[keyof typeof JOBS];

/** Event webhook yang belum dipetakan ke pengguna. */
export const ROUTE = "activity.route";
export type RouteData = { athleteId: string; intervalsId: string; deleted: boolean };

/** Job harian dan bulanan untuk semua pengguna. */
export const RETENTION = "retention.daily";
export const COST_REPORT = "ai.cost_report";
export const SERVER_TZ = "Asia/Jakarta";
export const RETENTION_CRON = "0 2 * * *";
export const COST_REPORT_CRON = "0 8 1 * *";

const RETRY = { retryLimit: 3, retryDelay: 30, retryBackoff: true };

export function createBoss(connectionString: string, options: { migrate?: boolean; schedule?: boolean; supervise?: boolean } = {}): PgBoss {
  return new PgBoss({ connectionString, migrate: false, schedule: true, supervise: true, ...options });
}

/** Antrean job per pengguna: policy `exclusive` agar singletonKey menolak duplikat selama job belum selesai (pg-boss v12). */
export function createUserQueue(boss: PgBoss, job: string): Promise<void> {
  return boss.createQueue(job, { policy: "exclusive", ...RETRY });
}

export async function createQueues(boss: PgBoss): Promise<void> {
  for (const job of Object.values(JOBS)) await createUserQueue(boss, job);
  for (const job of [ROUTE, RETENTION, COST_REPORT]) await boss.createQueue(job, RETRY);
}

/** Job per pengguna tidak boleh dobel untuk slot yang sama: singletonKey = jenis:user:slot (tanggal, jam polling, atau id aktivitas). */
export function singletonKey(job: string, userId: string, slot: string): string {
  return `${job}:${userId}:${slot}`;
}

export async function enqueueForUser(boss: PgBoss, job: string, userId: string, slot: string, data: object = {}, options: SendOptions = {}): Promise<string | null> {
  return boss.send(job, { ...data, userId, slot }, { ...options, singletonKey: singletonKey(job, userId, slot) });
}
