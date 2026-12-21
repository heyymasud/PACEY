// Proses worker pg-boss (arsitektur § 5): job `tick` tiap 5 menit = heartbeat + pemicu slot per pengguna.
import { requireEnv } from "@server/db";
import { createBoss, TICK, TICK_CRON } from "@server/jobs";
import { logger } from "@server/logger";

const boss = createBoss(requireEnv("DATABASE_SYSTEM_URL"));
boss.on("error", (err) => logger.error({ err }, "pg-boss error"));

await boss.start();
await boss.createQueue(TICK);
await boss.schedule(TICK, TICK_CRON, null, { tz: "UTC" });
await boss.work(TICK, async () => {
  // Slot per pengguna (wellness.fetch, daily.morning, …) ditambah di sprint berikutnya lewat enqueueForUser().
  logger.info("tick");
});
logger.info("worker siap");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void boss.stop({ graceful: true }).then(() => process.exit(0));
  });
}
