// Sinkronisasi aktivitas: polling, rekonsiliasi, impor riwayat, webhook (arsitektur § 4.1).
import type { PgBoss } from "pg-boss";
import { findMissing, saveActivities } from "../activities";
import { getSystemDb, withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { IntervalsActivity } from "../intervals/client";
import { withConnection } from "../intervals/connection";
import { enqueueForUser, JOBS, type RouteData } from "../jobs";
import { addDays } from "../time";
import { refreshHrZones, saveWellness } from "../wellness";

const RECONCILE_DAYS = 7; // NFR-REL-01
const HISTORY_WELLNESS_DAYS = 42; // arsitektur § 4.1
const HISTORY_OLDEST = "2000-01-01"; // "sejauh tersedia" (FR-DAT-03)
const WEBHOOK_SILENCE_MS = 24 * 3600_000; // BR-DAT-01

async function localToday(userId: string, now: Date): Promise<string> {
  return (await withUser(userId, (trx) => readLocalClock(trx, now))).date;
}

async function enqueueProcess(boss: PgBoss, userId: string, intervalsIds: string[], via: "webhook" | "polling"): Promise<void> {
  for (const intervalsId of intervalsIds) await enqueueForUser(boss, JOBS.process, userId, intervalsId, { intervalsId, via });
}

/** Aktivitas yang masih dianalisis intervals.icu belum punya beban, jadi ditunggu; lewat dari kemarin diambil apa adanya. */
function isReady(activity: IntervalsActivity, today: string): boolean {
  return Boolean(activity.analyzed) || activity.start_date_local.slice(0, 10) < addDays(today, -1);
}

/** Aktivitas kemarin & hari ini. Yang belum selesai dianalisis intervals.icu menunggu polling berikutnya. */
export async function pollActivities(boss: PgBoss, userId: string, now = new Date()): Promise<void> {
  const today = await localToday(userId, now);
  await withConnection(userId, {}, async ({ client, athleteId }) => {
    const activities = await client.listActivities(athleteId, addDays(today, -1));
    await enqueueProcess(boss, userId, await findMissing(userId, activities.filter((a) => isReady(a, today)).map((a) => a.id), "stored"), "polling");
    await withUser(userId, (trx) => trx.updateTable("connection").set({ last_sync_at: now }).execute());
  });
}

/** Bandingkan 7 hari terakhir (NFR-REL-01). OAuth tanpa webhook >24 jam padahal ada yang terlewat → polling cadangan. */
export async function reconcileActivities(boss: PgBoss, userId: string, now = new Date()): Promise<void> {
  const today = await localToday(userId, now);
  await withConnection(userId, {}, async ({ client, athleteId }) => {
    const ids = (await client.listActivities(athleteId, addDays(today, -RECONCILE_DAYS))).filter((a) => isReady(a, today)).map((a) => a.id);
    const [unstored, unprocessed] = [await findMissing(userId, ids, "stored"), await findMissing(userId, ids, "processed")];
    await enqueueProcess(boss, userId, unprocessed, "polling");
    if (unstored.length === 0) return;
    const silentSince = new Date(now.getTime() - WEBHOOK_SILENCE_MS);
    await withUser(userId, (trx) =>
      trx.updateTable("connection").set({ poll_fallback: true }).where("method", "=", "oauth").where((eb) => eb(eb.fn.coalesce("last_webhook_at", "connected_at"), "<", silentSince)).execute(),
    );
  });
}

/**
 * Impor saat koneksi pertama atau tersambung lagi: 3 request (daftar aktivitas, wellness 42 hari, zona). Idempoten, jadi bila anggaran habis
 * job diulang besok dari awal. Ringkasan HR hanya dihitung untuk 7 hari terakhir, lewat rekonsiliasi.
 */
export async function importHistory(boss: PgBoss, userId: string, now = new Date()): Promise<void> {
  const today = await localToday(userId, now);
  await withConnection(userId, {}, async (connected) => {
    const { client, athleteId } = connected;
    const activities = await client.listActivities(athleteId, HISTORY_OLDEST);
    await saveActivities(userId, activities.filter((a) => isReady(a, today)));
    await saveWellness(userId, await client.listWellness(athleteId, addDays(today, 1 - HISTORY_WELLNESS_DAYS), today));
    await refreshHrZones(userId, connected);
    await withUser(userId, (trx) => trx.updateTable("connection").set({ history_imported_at: now }).execute());
  });
  await enqueueForUser(boss, JOBS.reconcile, userId, `${today}:impor`);
}

export async function enqueueImport(boss: PgBoss, userId: string): Promise<void> {
  await enqueueForUser(boss, JOBS.importHistory, userId, "awal");
}

/** Event webhook → pengguna (role sistem). Data tetap diambil ulang dari API, bukan dari isi webhook. */
export async function routeWebhookActivity(boss: PgBoss, { athleteId, intervalsId }: RouteData, now = new Date()): Promise<void> {
  const connection = await getSystemDb()
    .updateTable("connection")
    .set({ last_webhook_at: now, poll_fallback: false })
    .where("intervals_athlete_id", "=", athleteId)
    .returning("user_id")
    .executeTakeFirst();
  if (connection) await enqueueProcess(boss, connection.user_id, [intervalsId], "webhook");
}
