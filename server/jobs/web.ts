// Pengirim job dari proses web: tanpa jadwal & pemeliharaan (itu tugas worker), role app_rls.
import type { PgBoss } from "pg-boss";
import { requireEnv } from "../db";
import { logger } from "../logger";
import { createBoss } from "./index";

let starting: Promise<PgBoss> | undefined;

export function getWebBoss(): Promise<PgBoss> {
  starting ??= (async () => {
    const boss = createBoss(requireEnv("DATABASE_RLS_URL"), { schedule: false, supervise: false });
    boss.on("error", (err) => logger.error({ err }, "pg-boss (web) error"));
    return boss.start();
  })().catch((error: unknown) => {
    starting = undefined; // DB sempat mati: coba lagi di permintaan berikutnya
    throw error;
  });
  return starting;
}
