// Proses worker pg-boss (arsitektur § 5): job `tick` tiap 5 menit = heartbeat + pemicu slot per pengguna, plus handler job sinkronisasi.
import { requireEnv } from "@server/db";
import { reportAiCost } from "@server/ai/cost-report";
import { COST_REPORT, COST_REPORT_CRON, createBoss, RETENTION, RETENTION_CRON, SERVER_TZ, TICK, TICK_CRON } from "@server/jobs";
import { logger } from "@server/logger";
import { enqueueDuePrograms } from "@server/program/schedule";
import { runRetention } from "@server/retention";
import { expireCards } from "@server/session/cards";
import { enqueueDueJobs } from "@server/sync/schedule";
import { registerSyncJobs } from "@server/sync/worker";

const boss = createBoss(requireEnv("DATABASE_SYSTEM_URL"));
boss.on("error", (err) => logger.error({ err }, "pg-boss error"));

await boss.start();
await boss.createQueue(TICK);
await registerSyncJobs(boss);
await boss.schedule(TICK, TICK_CRON, null, { tz: "UTC" });
await boss.work(TICK, async () => {
  await enqueueDueJobs(boss);
  await enqueueDuePrograms(boss);
  await expireCards();
  logger.info("tick");
});
await boss.schedule(RETENTION, RETENTION_CRON, null, { tz: SERVER_TZ });
await boss.work(RETENTION, () => runRetention());
await boss.schedule(COST_REPORT, COST_REPORT_CRON, null, { tz: SERVER_TZ });
await boss.work(COST_REPORT, () => reportAiCost(boss));
logger.info("worker siap");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void boss.stop({ graceful: true }).then(() => process.exit(0));
  });
}
