// GET /api/health (arsitektur § 9.4): DB tersambung + heartbeat worker (job tick selesai) < 10 menit.
import { sql } from "kysely";
import { getRlsDb } from "../db";
import { TICK } from "../jobs";
import { logger } from "../logger";

const HEARTBEAT_MAX_MS = 10 * 60_000;

export type Health = { ok: boolean; db: boolean; workerLastTickAt: string | null };

export async function checkHealth(now = Date.now()): Promise<Health> {
  try {
    // ponytail: membaca tabel internal pg-boss (pgboss.job); bila skemanya berubah saat upgrade, ganti ke tabel heartbeat sendiri.
    const { rows } = await sql<{ at: Date | null }>`select max(completed_on) as at from pgboss.job where name = ${TICK} and state = 'completed'`.execute(getRlsDb());
    const at = rows[0]?.at ?? null;
    return { ok: at !== null && now - at.getTime() < HEARTBEAT_MAX_MS, db: true, workerLastTickAt: at?.toISOString() ?? null };
  } catch (err) {
    logger.error({ err }, "pemeriksaan health gagal");
    return { ok: false, db: false, workerLastTickAt: null };
  }
}
