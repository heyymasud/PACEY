// Job harian per pengguna: pagi, cuaca malam, pengingat tidak aktif (arsitektur § 5; FR-PRG-08, FR-WEA-04, BR-NTF-02). Kalimatnya template, tanpa AI.
import { sql, type Transaction } from "kysely";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { eveningMessage, inactiveMessage, type Message, morningMessage, safetyMessage } from "../rules/daily-message";
import type { SessionKind } from "../rules/program";
import { applySafety, isProgramStopped, readAlert, readEvaluation } from "../safety";
import { hasRidden } from "../session/context";
import { OPEN_STATUSES } from "../session/status";
import { syncWeatherCard } from "../session/weather-card";
import { addDays, formatTimeOfDay } from "../time";
import { type ForecastOptions, loadUserForecast, readRideStart } from "../weather";
import { settleMissed } from "./missed";

export type NoticeKind = "pagi" | "malam" | "keselamatan" | "tidak_aktif";

const lockAthlete = (trx: Transaction<DB>) => trx.selectFrom("athlete").select("user_id").forUpdate().execute();

async function wasSent(trx: Transaction<DB>, kind: NoticeKind, since: string, timezone: string): Promise<boolean> {
  const row = await trx.selectFrom("notification").select("id").where("kind", "=", kind).where(sql<Date>`(created_at at time zone ${timezone})::date`, ">=", asDate(since)).limit(1).executeTakeFirst();
  return row !== undefined;
}

const notify = (trx: Transaction<DB>, userId: string, kind: NoticeKind, { title, body }: Message, url: string, now: Date) =>
  trx.insertInto("notification").values({ user_id: userId, kind, title, body, url, created_at: now }).execute();

async function readOpenSession(trx: Transaction<DB>, date: string) {
  const row = await trx.selectFrom("session").select(["id", "kind", "duration_min", "ride_time"]).where("date", "=", asDate(date)).where("status", "in", OPEN_STATUSES).orderBy("id", "desc").limit(1).executeTakeFirst();
  return row ? { id: row.id, kind: row.kind as SessionKind, durationMin: row.duration_min, rideTime: formatTimeOfDay(await readRideStart(trx, row.ride_time)) } : null;
}

/** Tanpa koneksi, ride yang belum masuk tidak berarti terlewat. */
async function isConnected(trx: Transaction<DB>): Promise<boolean> {
  return (await trx.selectFrom("connection").select("status").executeTakeFirst())?.status === "terhubung";
}

/** daily.morning: keselamatan → terlewat → cuaca, lalu satu pesan gabungan. Aman dijalankan ulang di hari yang sama. */
export async function runMorning(userId: string, options: ForecastOptions = {}): Promise<void> {
  const now = options.now ?? new Date();
  const forecast = await loadUserForecast(userId, { ...options, now });
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    if (await isProgramStopped(trx)) return;
    const { date, timezone } = await readLocalClock(trx, now);
    // Keselamatan dulu: sesi terlewat tidak boleh mengisi hari yang baru dinilai perlu ringan.
    await applySafety(trx, userId, date, now);
    const moved = (await isConnected(trx)) ? await settleMissed(trx, userId, date, now) : [];
    const ridden = await hasRidden(trx, date);
    const session = ridden ? null : await readOpenSession(trx, date);
    const hasForecast = forecast !== null && forecast !== "tanpa_kelurahan";
    const weather = session && session.kind !== "istirahat" && hasForecast ? await syncWeatherCard(trx, userId, session.id, forecast, now) : null;

    if ((ridden && moved.length === 0) || (await wasSent(trx, "pagi", date, timezone))) return;
    const alert = await readAlert(trx, date);
    const message = morningMessage({
      session, moved, weather, rideTime: session?.rideTime ?? "",
      alert: alert && alert.level !== "merah" && !ridden ? { level: alert.level as "kuning" | "oranye", overridden: alert.overridden, seeDoctor: alert.seeDoctor } : null,
    });
    // Pengingat sesi biasa mengalah bila hari ini sudah ada pengingat tidak aktif.
    if (!message || (message.routine && (await wasSent(trx, "tidak_aktif", date, timezone)))) return;
    await notify(trx, userId, "pagi", message, "/hari-ini", now);
  });
}

/** weather.evening: selalu dikirim bila besok ada sesi dan prakiraannya ada (keputusan pemilik 2026-12-23). */
export async function runEvening(userId: string, options: ForecastOptions = {}): Promise<void> {
  const now = options.now ?? new Date();
  const forecast = await loadUserForecast(userId, { ...options, now });
  if (forecast === null || forecast === "tanpa_kelurahan") return;
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    if (await isProgramStopped(trx)) return;
    const { date, timezone } = await readLocalClock(trx, now);
    const session = await readOpenSession(trx, addDays(date, 1));
    if (!session || session.kind === "istirahat") return;
    // Sakit hari ini: besok pasti istirahat, jadi tidak ada sesi untuk dikabarkan.
    if ((await readEvaluation(trx, addDays(date, 1))).signals.includes("sakit")) return;
    const weather = await syncWeatherCard(trx, userId, session.id, forecast, now);
    if (!weather || (await wasSent(trx, "malam", date, timezone))) return;
    await notify(trx, userId, "malam", eveningMessage(session, session.rideTime, weather), "/hari-ini", now);
  });
}

/** inactivity.check: tanpa aktivitas apa pun ≥5 hari, diulang tiap 3 hari, tidak di hari yang sudah punya pesan pagi. */
export async function checkInactivity(userId: string, now = new Date()): Promise<void> {
  const [inactiveDays, repeatDays] = await Promise.all([getNumberConfig("ntf.inactive_days"), getNumberConfig("ntf.inactive_repeat_days")]);
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    if ((await isProgramStopped(trx)) || !(await isConnected(trx))) return;
    const { date, timezone } = await readLocalClock(trx, now);
    const last = await trx.selectFrom("activity").select(dateText("date_local").as("date")).orderBy("date_local", "desc").limit(1).executeTakeFirst();
    const connected = await trx.selectFrom("connection").select(sql<string | null>`(connected_at at time zone ${timezone})::date::text`.as("date")).executeTakeFirst();
    // Jeda yang baru selesai bukan tidak aktif.
    const resumed = await trx.selectFrom("pause").select(sql<string>`(ended_at at time zone ${timezone})::date::text`.as("date")).where("ended_at", "is not", null).orderBy("ended_at", "desc").limit(1).executeTakeFirst();
    const since = [last?.date, connected?.date, resumed?.date].filter((day): day is string => day != null).sort().at(-1);
    const alert = await readAlert(trx, date);
    if (alert && !alert.overridden) return; // jangan mengajak gowes orang yang sedang diminta pulih
    if (!since || since > addDays(date, -inactiveDays)) return;
    if ((await wasSent(trx, "pagi", date, timezone)) || (await wasSent(trx, "tidak_aktif", addDays(date, 1 - repeatDays), timezone))) return;
    await notify(trx, userId, "tidak_aktif", inactiveMessage(), "/hari-ini", now);
  });
}

/** Data tubuh atau check-in baru masuk: nilai ulang hari ini (safety.reevaluate). Kabar hanya bila levelnya naik setelah pesan pagi terkirim. */
export async function reevaluateSafety(userId: string, { notifyRaise, now = new Date() }: { notifyRaise: boolean; now?: Date }): Promise<void> {
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const { date, timezone } = await readLocalClock(trx, now);
    const { raisedTo } = await applySafety(trx, userId, date, now);
    if (!notifyRaise || raisedTo === null || !(await wasSent(trx, "pagi", date, timezone)) || (await wasSent(trx, "keselamatan", date, timezone))) return;
    const session = await readOpenSession(trx, date);
    await notify(trx, userId, "keselamatan", safetyMessage(raisedTo, session), "/hari-ini", now);
  });
}
