// Sinkronisasi aktivitas: polling, rekonsiliasi, impor riwayat, webhook (arsitektur § 4.1).
import type { PgBoss } from "pg-boss";
import { findChartless, findOutdated, findUnlisted, findUnstored, isStoredBefore, saveActivities } from "../activities";
import { getSystemDb, withUser } from "../db";
import { readLocalClock } from "../db/local-clock";
import type { IntervalsActivity } from "../intervals/client";
import { withConnection } from "../intervals/connection";
import { enqueueForUser, JOBS, type RouteData } from "../jobs";
import { addDays } from "../time";
import { refreshHrZones, saveWellness } from "../wellness";

const RECONCILE_DAYS = 7; // NFR-REL-01
const REFRESH_DAYS = 42; // beban & penghapusan dicek sejauh jendela kebugaran (CTL); tetap 1 request
// ponytail: sisanya dicek malam berikutnya; tiap kandidat 1 request prioritas, jadi hapus massal tidak menghabiskan jatah polling
const MAX_DELETION_CHECKS = 10;
// ponytail: 2 request per ride, di dalam sisa anggaran mode polling (±14). Ride yang streamnya selalu gagal dicoba lagi tiap malam; tandai bila jumlahnya mendekati 5
const MAX_CHARTS = 5;
const HISTORY_WELLNESS_DAYS = 42; // arsitektur § 4.1
const HISTORY_OLDEST = "2000-01-01"; // "sejauh tersedia" (FR-DAT-03)
// ponytail: jeda tetap supaya analisis intervals.icu selesai dan event UPLOADED + ANALYZED menyatu lewat singletonKey. Analisis yang lebih lama diperbaiki event ANALYZED atau rekonsiliasi malam.
const WEBHOOK_DELAY_S = 90;
const WEBHOOK_SILENCE_MS = 24 * 3600_000; // BR-DAT-01

async function localToday(userId: string, now: Date): Promise<string> {
  return (await withUser(userId, (trx) => readLocalClock(trx, now))).date;
}

async function enqueueProcess(boss: PgBoss, userId: string, intervalsIds: string[], via: "webhook" | "polling"): Promise<void> {
  for (const intervalsId of intervalsIds) await enqueueForUser(boss, JOBS.process, userId, intervalsId, { intervalsId, via }, via === "webhook" ? { startAfter: WEBHOOK_DELAY_S } : {});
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
    await enqueueProcess(boss, userId, await findUnstored(userId, activities.filter((a) => isReady(a, today)).map((a) => a.id)), "polling");
    await withUser(userId, (trx) => trx.updateTable("connection").set({ last_sync_at: now }).execute());
  });
}

/**
 * Bandingkan 7 hari terakhir (NFR-REL-01): yang terlewat atau dihitung ulang diproses. Sampai 42 hari ke belakang, metrik
 * diperbarui dan ride yang hilang dari daftar dikonfirmasi activity.process sebelum dihapus.
 * OAuth tanpa webhook >24 jam padahal ada yang terlewat → polling cadangan.
 */
export async function reconcileActivities(boss: PgBoss, userId: string, now = new Date()): Promise<void> {
  const today = await localToday(userId, now);
  await withConnection(userId, {}, async ({ client, athleteId }) => {
    const oldest = addDays(today, -REFRESH_DAYS);
    const listed = await client.listActivities(athleteId, oldest);
    const ready = listed.filter((a) => isReady(a, today));
    const recent = ready.filter((a) => a.start_date_local.slice(0, 10) >= addDays(today, -RECONCILE_DAYS));
    const unstored = await findUnstored(userId, recent.map((a) => a.id));
    const unlisted = await findUnlisted(userId, oldest, listed.map((a) => a.id));
    const outdated = await findOutdated(userId, recent);
    const moved = await saveActivities(userId, ready.filter((a) => !outdated.includes(a.id))); // yang outdated disimpan activity.process
    await enqueueProcess(boss, userId, [...outdated, ...moved, ...unlisted.slice(0, MAX_DELETION_CHECKS)], "polling");
    const chartless = await findChartless(userId, listed.map((a) => a.id).filter((id) => !outdated.includes(id) && !moved.includes(id)), MAX_CHARTS); // yang lain mendapat grafiknya dari activity.process
    for (const intervalsId of chartless) await enqueueForUser(boss, JOBS.chart, userId, intervalsId, { intervalsId });
    if (unstored.length === 0) return;
    const silentSince = new Date(now.getTime() - WEBHOOK_SILENCE_MS);
    await withUser(userId, (trx) =>
      trx.updateTable("connection").set({ poll_fallback: true }).where("method", "=", "oauth").where((eb) => eb(eb.fn.coalesce("last_webhook_at", "connected_at"), "<", silentSince)).execute(),
    );
  });
}

/**
 * Impor saat koneksi pertama atau tersambung lagi: 3 request (daftar aktivitas, wellness 42 hari, zona). Idempoten, jadi bila anggaran habis
 * job diulang besok dari awal. Ride 7 hari terakhir diproses lewat rekonsiliasi; ringkasan dan grafik detak ride 42 hari dicicil tiap malam.
 */
export async function importHistory(boss: PgBoss, userId: string, now = new Date()): Promise<void> {
  const today = await localToday(userId, now);
  await withConnection(userId, {}, async (connected) => {
    const { client, athleteId } = connected;
    const activities = await client.listActivities(athleteId, HISTORY_OLDEST);
    await enqueueProcess(boss, userId, await saveActivities(userId, activities.filter((a) => isReady(a, today))), "polling");
    await saveWellness(userId, await client.listWellness(athleteId, addDays(today, 1 - HISTORY_WELLNESS_DAYS), today));
    await refreshHrZones(userId, connected);
    await withUser(userId, (trx) => trx.updateTable("connection").set({ history_imported_at: now }).execute());
  });
  await enqueueForUser(boss, JOBS.reconcile, userId, `${today}:impor`);
}

export async function enqueueImport(boss: PgBoss, userId: string): Promise<void> {
  await enqueueForUser(boss, JOBS.importHistory, userId, "awal");
}

/**
 * Event webhook → pengguna (role sistem). Data tetap diambil ulang dari API, bukan dari isi webhook. Hitung ulang ride tersimpan
 * yang lebih tua dari 7 hari dilewati: hitung ulang massal (zona diubah) bisa menghabiskan anggaran; detik per zonanya tetap, bebannya diperbarui rekonsiliasi sampai 42 hari.
 */
export async function routeWebhookActivity(boss: PgBoss, { athleteId, intervalsId, deleted }: RouteData, now = new Date()): Promise<void> {
  const connection = await getSystemDb()
    .updateTable("connection")
    .set({ last_webhook_at: now, poll_fallback: false })
    .where("intervals_athlete_id", "=", athleteId)
    .returning("user_id")
    .executeTakeFirst();
  if (!connection) return;
  const userId = connection.user_id;
  if (!deleted && (await isStoredBefore(userId, intervalsId, addDays(await localToday(userId, now), -RECONCILE_DAYS)))) return;
  await enqueueProcess(boss, userId, [intervalsId], "webhook");
}
