// Antrean pg-boss (arsitektur § 5). Skema `pgboss` dibuat oleh scripts/migrate.ts sebagai app_owner.
import { PgBoss } from "pg-boss";

export const TICK = "tick";
export const TICK_CRON = "*/5 * * * *";

export function createBoss(connectionString: string, migrate = false): PgBoss {
  return new PgBoss({ connectionString, migrate, schedule: true, supervise: true });
}

/** Antrean job per pengguna: policy `exclusive` agar singletonKey menolak duplikat selama job belum selesai (pg-boss v12). */
export function createUserQueue(boss: PgBoss, job: string): Promise<void> {
  return boss.createQueue(job, { policy: "exclusive" });
}

/** Job per pengguna tidak boleh dobel untuk slot yang sama: singletonKey = jenis:user:tanggal. */
export function singletonKey(job: string, userId: string, dateLocal: string): string {
  return `${job}:${userId}:${dateLocal}`;
}

export async function enqueueForUser(boss: PgBoss, job: string, userId: string, dateLocal: string): Promise<string | null> {
  return boss.send(job, { userId, dateLocal }, { singletonKey: singletonKey(job, userId, dateLocal) });
}
