// Data pengguna untuk chat (arsitektur § 3.4, NFR-PRV-02; keputusan pemilik 2026-12-23). Daftarnya sama dengan /privasi.
// Tidak pernah dikirim: email, nama, token, tanggal lahir, kota/kelurahan, dan jawaban skrining.
import { type Transaction } from "kysely";
import { withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readChatEvents } from "../event/view";
import { loadFuelItemsIn, readSessionFueling } from "../fueling";
import { buildInsightPrompt } from "../ai/insight-prompt";
import { readVoice } from "../ai/voice";
import { readRideBike } from "../bike";
import { ensureReview, readReviewFacts } from "../insight/review";
import { readForgetCutoff, readMemories } from "../memory";
import { mondayOf } from "../program/week";
import { listForbiddenWords } from "../rules/chat-guard";
import { describeFueling } from "../rules/fueling-text";
import { freshnessLabel, freshnessPct } from "../rules/freshness";
import type { SessionKind } from "../rules/program";
import { englishDay, indonesianDay, nameDay, nameSession } from "../rules/session-names";
import { readAlert } from "../safety";
import { ACTIVE_STATUSES } from "../session/status";
import { addDays, localClock } from "../time";
import { loadUserForecast, readRideStart, SCREEN_TIMEOUT_MS, viewWeather } from "../weather";

const RECENT_RIDES = 5;
const METRIC_MAX_AGE_DAYS = 7;
const MAX_MEMORIES = 40;
const MAX_FOODS = 12;
const HISTORY_MESSAGES = 20;
/** Jatah token gratis per menit terbatas: riwayat panjang dipotong dari yang terlama. */
const HISTORY_CHARS = 4_000;
const DEFAULT_RIDE_MIN = 60;

const round = (value: string | null | undefined) => (value == null ? null : Math.round(Number(value)));

async function readPerson(trx: Transaction<DB>, year: number) {
  const profile = await trx.selectFrom("profile").select(["birth_year", "sex", "weight_kg", "bikes", "vegetarian", "allergies", "food_restrictions"]).executeTakeFirst();
  const goal = await trx.selectFrom("goal").select(["primary_goal", "secondary_goal"]).executeTakeFirst();
  const screening = await trx.selectFrom("screening").select("has_medical_condition").orderBy("id", "desc").limit(1).executeTakeFirst();
  const avoid = [...(profile?.vegetarian ? ["vegetarian"] : []), ...(profile?.allergies ?? []), ...(profile?.food_restrictions ?? [])];
  return {
    avoid,
    data: {
      target: [goal?.primary_goal, goal?.secondary_goal].filter(Boolean), sepeda: profile?.bikes ?? [], pantangan: avoid,
      tubuh: { usia: profile?.birth_year ? year - profile.birth_year : null, jenis_kelamin: profile?.sex ?? null, berat_kg: profile?.weight_kg ? Number(profile.weight_kg) : null, ada_kondisi_medis: screening?.has_medical_condition ?? null },
    },
  };
}

async function readMetrics(trx: Transaction<DB>, today: string) {
  const rows = await trx.selectFrom("wellness").select([dateText("date").as("date"), "sleep_s", "resting_hr", "ctl", "atl", "feeling"]).where("date", "<=", asDate(today)).where("date", ">", asDate(addDays(today, -METRIC_MAX_AGE_DAYS))).orderBy("date", "desc").execute();
  const now = rows.find(({ date }) => date === today);
  const fitness = rows.find(({ ctl }) => ctl !== null);
  const pct = freshnessPct(fitness?.ctl == null ? null : Number(fitness.ctl), fitness?.atl == null ? null : Number(fitness.atl));
  const alert = await readAlert(trx, today);
  return {
    kebugaran: round(fitness?.ctl), kelelahan: round(fitness?.atl), kesegaran: pct === null ? null : `${Math.round(pct)}% (${freshnessLabel(pct)})`,
    tidur_semalam_jam: now?.sleep_s ? Math.round(now.sleep_s / 360) / 10 : null, hr_istirahat: now?.resting_hr ?? null, rasa_badan_hari_ini: now?.feeling ?? null,
    // Bendera merah tidak dikirim (BR-SAF-03); status program "terkunci" sudah cukup.
    peringatan_hari_ini: alert && alert.level !== "merah" ? { level: alert.level, tanda: alert.signals, diabaikan: alert.overridden } : null,
  };
}

async function readProgram(trx: Transaction<DB>, today: string) {
  const { locked_reason } = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
  const pause = await trx.selectFrom("pause").select("reason").where("ended_at", "is", null).executeTakeFirst();
  const week = await trx.selectFrom("program_week").select(["phase", "week_in_cycle", "explanation"]).where("week_start", "=", asDate(mondayOf(today))).executeTakeFirst();
  const rows = locked_reason ? [] : await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "duration_min", "zone_target", "status"]).where("status", "in", ACTIVE_STATUSES)
    .where("date", ">=", asDate(mondayOf(today))).where("date", "<=", asDate(addDays(mondayOf(today), 13))).orderBy("date").orderBy("id").execute();
  const status = locked_reason ? "terkunci" as const : pause ? "dijeda" as const : "berjalan" as const;
  return { status, pauseReason: pause?.reason ?? null, week, rows };
}

async function readRides(trx: Transaction<DB>) {
  const rows = await trx.selectFrom("activity as a").leftJoin("session_assessment as s", "s.session_id", "a.session_id").select([dateText("a.date_local").as("date"), "a.moving_time_s", "a.distance_m", "a.load", "a.rpe", "s.label"])
    .where("a.is_cycling", "=", true).orderBy("a.start_at", "desc").limit(RECENT_RIDES).execute();
  return rows.map((row) => ({ tanggal: row.date, menit: Math.round(row.moving_time_s / 60), km: row.distance_m === null ? null : Math.round(Number(row.distance_m) / 100) / 10, beban: round(row.load), rasa: row.rpe, dibanding_rencana: row.label }));
}

/** Pesan bendera merah dan obrolan sebelum ingatan terakhir dihapus atau dikoreksi tidak pernah ikut (BR-SAF-03, BR-CHT-05). */
async function readHistory(trx: Transaction<DB>, before: string) {
  const cutoff = await readForgetCutoff(trx);
  const rows = await trx.selectFrom("chat_message").select(["role", "content"]).where("id", "<", before).where("kind", "!=", "bendera_merah")
    .$if(cutoff !== null, (qb) => qb.where("created_at", ">", cutoff)).orderBy("id", "desc").limit(HISTORY_MESSAGES - 1).execute();
  const kept: { role: "user" | "assistant"; content: string }[] = [];
  let chars = 0;
  for (const { role, content } of rows) {
    chars += content.length;
    if (chars > HISTORY_CHARS) break;
    kept.unshift({ role: role === "user" ? "user" : "assistant", content });
  }
  return kept;
}

/** Sesi yang harinya disebut di pesan; tanpa itu, sesi berikutnya. */
function findAskedSession<T extends { date: string }>(message: string, open: T[], tomorrow: string): T | undefined {
  const text = message.toLowerCase().replace(/\bminggu (?:ini|depan|lalu)\b/g, "");
  return open.find(({ date }) => [indonesianDay(date), englishDay(date)].some((day) => text.includes(day.toLowerCase())) || (date === tomorrow && /\b(?:besok|tomorrow)\b/.test(text))) ?? open[0];
}

/** Fakta ride dan ulasan yang sedang tampil, supaya jawabannya tidak membantah layar. */
async function readAskedRide(trx: Transaction<DB>, rideId: string, today: string) {
  const found = await readReviewFacts(trx, rideId, today);
  if (!found) return null;
  const { bike } = await readRideBike(trx, found.ride);
  const text = await ensureReview(trx, rideId, found.facts);
  return { tanggal: found.ride.date, ...(JSON.parse(buildInsightPrompt(found.facts, text, { cause: found.facts.cause, bike })) as object) };
}

export async function loadChatContext(userId: string, { message, messageId, rideId, now }: { message: string; messageId: string; rideId: string | null; now: Date }) {
  const forecast = await loadUserForecast(userId, { timeoutMs: SCREEN_TIMEOUT_MS, now });
  return withUser(userId, async (trx) => {
    const { date: today, timezone } = await readLocalClock(trx, now);
    const lastDay = addDays(mondayOf(today), 13);
    const nameWeek = (date: string) => (date < addDays(mondayOf(today), 7) ? "ini" : "depan");
    const calendar = Array.from({ length: 14 }, (_, i) => addDays(today, i)).filter((date) => date <= lastDay).map((date) => ({ tanggal: date, hari: nameDay(date), minggu: nameWeek(date) }));
    const person = await readPerson(trx, Number(today.slice(0, 4)));
    const program = await readProgram(trx, today);
    const open = program.rows.filter((row) => row.date >= today && row.status !== "selesai" && row.kind !== "istirahat");
    const weatherOn = async (date: string) => {
      const session = open.find((row) => row.date === date);
      const seen = await viewWeather(forecast, { date, startMin: await readRideStart(trx, null), durationMin: session?.duration_min ?? DEFAULT_RIDE_MIN, timezone }, now);
      return seen.available ? { jam: seen.rideTime, suhu_c: seen.tempC, terasa_c: seen.heatIndexC, cuaca: seen.desc, aqi: seen.aqi } : null;
    };
    const items = await loadFuelItemsIn(trx);
    const ride = rideId ? await readAskedRide(trx, rideId, today) : null;
    const next = findAskedSession(message, open, addDays(today, 1));
    const fueling = next && (await readSessionFueling(trx, { kind: next.kind, durationMin: next.duration_min, startMin: await readRideStart(trx, null), heatIndexC: null }));
    const memories = (await readMemories(trx)).slice(0, MAX_MEMORIES);
    const data = {
      sekarang: { tanggal: today, hari: nameDay(today), jam: `${String(Math.floor(localClock(now, timezone).minutes / 60)).padStart(2, "0")}.00` },
      kalender: calendar, ...person.data, metrik: await readMetrics(trx, today),
      program: { status: program.status, alasan_jeda: program.pauseReason, fase: program.week?.phase ?? null, minggu_dalam_siklus: program.week?.week_in_cycle ?? null, penjelasan_minggu: program.week?.explanation.slice(0, 300) ?? null },
      sesi: program.rows.map((row) => ({ id: row.id, minggu: nameWeek(row.date), hari: nameDay(row.date), tanggal: row.date, jenis: row.kind, menit: row.duration_min, zona: row.zone_target, status: row.status === "selesai" ? "selesai" : row.date < today ? "lewat" : "belum" })),
      event: await readChatEvents(trx, today),
      ride_terakhir: await readRides(trx),
      ride_yang_ditanyakan: ride,
      ingatan: memories.map(({ category, content }) => ({ kategori: category, isi: content })),
      cuaca: { hari_ini: await weatherOn(today), besok: await weatherOn(addDays(today, 1)) },
      makanan_boleh: items.filter(({ allowed }) => allowed).sort((a, b) => Number(b.inStock) - Number(a.inStock)).slice(0, MAX_FOODS).map(({ name }) => name),
    };
    return {
      data, voice: await readVoice(trx), hasMedicalCondition: person.data.tubuh.ada_kondisi_medis === true, status: program.status, history: await readHistory(trx, messageId),
      sessions: open.map(({ id, date }) => ({ id, date })), nextMonday: addDays(mondayOf(today), 7), dates: calendar.map(({ tanggal }) => tanggal),
      forbiddenFoods: [...listForbiddenWords(person.avoid), ...items.filter(({ allowed }) => !allowed).map(({ name }) => name)],
      fueling: describeFueling(next && fueling ? { session: nameSession({ kind: next.kind as SessionKind, durationMin: next.duration_min }), day: nameDay(next.date), plan: fueling.plan } : null),
    };
  });
}
export type ChatContext = Awaited<ReturnType<typeof loadChatContext>>;
