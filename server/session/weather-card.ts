// Usulan cuaca: dibuat dari prakiraan, program baru berubah setelah pengguna setuju (BR-WEA-01…03, BR-PRG-14; arsitektur § 3.3f).
import { sql, type Transaction } from "kysely";
import { z } from "zod";
import { getNumberConfig } from "../config";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { type Block, SESSION_LIBRARY, type SessionKind } from "../rules/program";
import { checkPlacement, rest } from "../rules/session-change";
import { explainChange, findProblems, headline, type Problem, proposeForWeather, type RideWeather, type WeatherChange } from "../rules/weather";
import { addDays, formatTimeOfDay, type LocalClock, parseTimeOfDay } from "../time";
import { type Forecast, loadThresholds, readRideStart, weatherAt } from "../weather";
import { weekdayOf } from "../program/week";
import { expireSessionCards, replaceSession, WEATHER_CAUSE } from "./apply";
import { isChangeable, readChosenRest, readContext, type SessionContext } from "./context";
import { applyMove } from "./move";

/** Jam gowes yang ditawarkan: terang, dan selesai sebelum gelap. */
const FIRST_START = 5 * 60;
const LAST_END = 18 * 60;
const STEP = 30;
/** Usulan jam hari ini masih memberi waktu bersiap. */
const PREPARE_MIN = 45;
const PROBLEMS = ["petir", "hujan_lebat", "panas_bahaya", "udara_buruk", "panas", "udara_sedang", "hujan_ringan"] as const satisfies Problem[];

const UNSAFE: Problem[] = ["petir", "hujan_lebat", "panas_bahaya"];

const kindSchema = z.enum(["istirahat", "pemulihan", "endurance", "ride_panjang", "tempo", "interval"]);
const blockSchema = z.object({ minutes: z.number(), zone: z.union([z.literal(3), z.literal(4)]) });
export const weatherPayloadSchema = z.object({
  sessionId: z.string(),
  problem: z.enum(PROBLEMS),
  from: z.object({ kind: kindSchema, durationMin: z.number(), date: z.string(), rideTime: z.string() }),
  to: z.discriminatedUnion("type", [
    z.object({ type: z.literal("jam"), rideTime: z.string() }),
    z.object({ type: z.literal("hari"), date: z.string() }),
    z.object({ type: z.literal("singkat"), kind: kindSchema, durationMin: z.number(), zoneTarget: z.number().nullable(), blocks: z.array(blockSchema) }),
    z.object({ type: z.literal("istirahat") }),
  ]),
});
type Payload = z.infer<typeof weatherPayloadSchema>;

/** Semua usulan untuk tanggal itu, juga dari sesi yang sudah diganti: penolakan tetap diingat. */
const cardsOf = (trx: Transaction<DB>, date: string) => trx.selectFrom("action_card").select(["id", "status", "payload"]).where("kind", "=", "cuaca").where(sql`payload->'from'->>'date'`, "=", date);

/** Hari kosong lain di minggu itu yang lolos BR-PRG-02 dan BR-PRG-09. */
async function readFreeDays(trx: Transaction<DB>, { session, sessions, eased, today, monday }: SessionContext): Promise<string[]> {
  const schedule = await trx.selectFrom("schedule_day").select(["available", "max_minutes"]).orderBy("weekday").execute();
  const ridden = await trx.selectFrom("activity").select(sql<string>`date_local::text`.as("date")).where("is_cycling", "=", true).where("date_local", ">=", asDate(monday)).execute();
  const chosenRest = await readChosenRest(trx, today);
  const others = [...sessions.filter(({ id }) => id !== session.id), ...eased.filter(({ replacementId }) => replacementId !== session.id)];
  return [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(monday, day)).filter((date) => {
    const day = schedule[weekdayOf(date)];
    return date > today && date !== session.date && day?.available === true && day.max_minutes >= session.durationMin && !chosenRest.includes(date) && !ridden.some((ride) => ride.date === date)
      && !others.some((other) => other.date === date && other.kind !== "istirahat") && checkPlacement([...others, { ...session, date }]).length === 0;
  });
}

export type SessionWeather = { weather: RideWeather; problems: Problem[]; proposal: WeatherChange | null; rideTime: string };

/**
 * Cocokkan usulan yang menunggu dengan prakiraan terbaru. Usulan untuk masalah yang sama yang sudah ditolak tidak diajukan lagi.
 * null = prakiraan tidak menjangkau sesi itu. Pemanggil memegang kunci baris atlet.
 */
export async function syncWeatherCard(trx: Transaction<DB>, userId: string, sessionId: string, forecast: Forecast, now: Date): Promise<SessionWeather | null> {
  const context = await readContext(trx, sessionId, now);
  if (!isChangeable(context)) return null;
  const { session, today } = context;
  const { minutes, timezone } = await readLocalClock(trx, now);
  const row = await trx.selectFrom("session").select(["ride_time", "blocks", "cause"]).where("id", "=", sessionId).executeTakeFirstOrThrow();
  const startMin = await readRideStart(trx, row.ride_time);
  const at = (date: string, start: number) => weatherAt(forecast, { date, startMin: start, durationMin: session.durationMin, timezone });
  const weather = at(session.date, startMin);
  if (!weather) return null;

  const earliest = session.date === today ? Math.max(FIRST_START, minutes + PREPARE_MIN) : FIRST_START;
  const starts = Array.from({ length: Math.floor((LAST_END - FIRST_START) / STEP) + 1 }, (_, i) => FIRST_START + i * STEP).filter((start) => start >= earliest && start !== startMin && start + session.durationMin <= LAST_END);
  const withWeather = <T extends object>(option: T, found: RideWeather | null) => (found ? [{ ...option, weather: found }] : []);
  const thresholds = await loadThresholds();
  const found = proposeForWeather({
    session: { kind: session.kind, durationMin: session.durationMin, blocks: row.blocks as unknown as Block[] }, startMin, weather, thresholds, shortenRatio: await getNumberConfig("wea.shorten_ratio"),
    times: starts.flatMap((start) => withWeather({ startMin: start }, at(session.date, start))),
    days: (await readFreeDays(trx, context)).flatMap((date) => withWeather({ date }, at(date, startMin))),
  });
  const result = { weather, problems: findProblems(weather, thresholds), rideTime: formatTimeOfDay(startMin) };
  const cards = (await cardsOf(trx, session.date).execute()).map((card) => ({ ...card, payload: weatherPayloadSchema.parse(card.payload) }));
  const pending = cards.filter((card) => card.status === "pending" && card.payload.sessionId === sessionId);
  // Kualitas udara tidak terbaca bukan berarti membaik: usulan karena udara dipertahankan, kecuali ada masalah yang lebih berat.
  const airCard = weather.aqi === null ? pending.find(({ payload: { problem, from } }) => problem.startsWith("udara_") && from.rideTime === result.rideTime) : undefined;
  const keepsAir = airCard && (!found || PROBLEMS.indexOf(found.problem) > PROBLEMS.indexOf(airCard.payload.problem)) ? airCard.payload : undefined;
  if (keepsAir) {
    const { to } = keepsAir;
    const target = to.type === "jam" ? at(session.date, parseTimeOfDay(to.rideTime)) : to.type === "hari" ? at(to.date, startMin) : weather;
    result.problems.unshift(keepsAir.problem);
    if (target && !findProblems(target, thresholds).some((problem) => UNSAFE.includes(problem))) return { ...result, proposal: to };
  }
  // Jam atau hari tujuannya kini tidak aman, dan udara di pilihan lain tidak diketahui: tinggal istirahat.
  const proposal = keepsAir ? { problem: keepsAir.problem, to: { type: "istirahat" as const } } : found;
  // Sesi yang sudah dipersingkat karena cuaca tidak dipersingkat lagi.
  if (!proposal || (proposal.to.type === "singkat" && row.cause === WEATHER_CAUSE)) {
    await expireWeatherCards(trx, sessionId);
    return { ...result, proposal: null };
  }
  const payload: Payload = { sessionId, problem: proposal.problem, from: { kind: session.kind, durationMin: session.durationMin, date: session.date, rideTime: result.rideTime }, to: proposal.to };
  const isSame = (stored: Payload) => stored.problem === payload.problem && stored.from.date === payload.from.date && stored.from.rideTime === payload.from.rideTime;
  if (cards.some((card) => card.status === "rejected" && isSame(card.payload))) return { ...result, proposal: null };
  if (!pending.some((card) => isSame(card.payload) && JSON.stringify(card.payload.to) === JSON.stringify(payload.to))) {
    await expireWeatherCards(trx, sessionId);
    await trx.insertInto("action_card").values({ user_id: userId, kind: "cuaca", payload: JSON.stringify(payload), validation: JSON.stringify({ rules: [] }), created_at: now }).execute();
  }
  return { ...result, proposal: proposal.to };
}

const expireWeatherCards = (trx: Transaction<DB>, sessionId: string) => trx.updateTable("action_card").set({ status: "expired" }).where("kind", "=", "cuaca").where("status", "=", "pending").where(sql`payload->>'sessionId'`, "=", sessionId).execute();

const relativeDay = (date: string, today: string) => (date === today ? "hari ini" : date === addDays(today, 1) ? "besok" : "hari itu");

/** Jam gowesnya (atau jam yang diusulkan) hari ini sudah lewat. */
const isTooLate = ({ from, to }: Payload, clock: LocalClock) => from.date === clock.date && parseTimeOfDay(to.type === "jam" ? to.rideTime : from.rideTime) <= clock.minutes;

/** Usulan yang menunggu keputusan untuk salah satu sesi ini. */
export async function readWeatherCard(trx: Transaction<DB>, sessionIds: string[], now: Date) {
  if (sessionIds.length === 0) return null;
  const clock = await readLocalClock(trx, now);
  const oldest = new Date(now.getTime() - (await getNumberConfig("cht.card_ttl_h")) * 3_600_000);
  const card = await trx.selectFrom("action_card").select(["id", "payload"]).where("kind", "=", "cuaca").where("status", "=", "pending").where("created_at", ">", oldest)
    .where(sql<string>`payload->>'sessionId'`, "in", sessionIds).orderBy(sql`payload->'from'->>'date'`).limit(1).executeTakeFirst();
  if (!card) return null;
  const payload = weatherPayloadSchema.parse(card.payload);
  if (isTooLate(payload, clock)) return null;
  const { problem, from, to } = payload;
  return { id: card.id, title: headline(problem, relativeDay(from.date, clock.date)), reason: explainChange(to), from, to };
}
export type WeatherCard = NonNullable<Awaited<ReturnType<typeof readWeatherCard>>>;

/** Terapkan usulan yang disetujui; null = sesinya sudah berubah sejak usulan dibuat (BR-PRG-14). */
export async function acceptWeatherCard(trx: Transaction<DB>, payload: Payload, context: SessionContext | null, now: Date): Promise<string | null> {
  const { from, to, sessionId } = payload;
  if (!context || !isChangeable(context) || isTooLate(payload, await readLocalClock(trx, now))) return null;
  const { session } = context;
  if (session.kind !== from.kind || session.durationMin !== from.durationMin || session.date !== from.date) return null;
  if (to.type === "jam") {
    await trx.updateTable("session").set({ ride_time: to.rideTime, changed_by: "pengguna", updated_at: now }).where("id", "=", sessionId).execute();
    await expireSessionCards(trx, sessionId);
    return sessionId;
  }
  if (to.type === "hari") {
    if (!(await readFreeDays(trx, context)).includes(to.date)) return null;
    await applyMove(trx, context, to.date, now);
    return sessionId;
  }
  const next = to.type === "istirahat" ? rest("Cuaca tidak aman untuk gowes. Istirahat, tidak dihitung terlewat.") : { ...to, zoneTarget: SESSION_LIBRARY[to.kind as SessionKind].zone, explanation: "Dipersingkat karena cuaca. Intinya tetap sama." };
  return replaceSession(trx, sessionId, next, { changedBy: "pengguna", cause: WEATHER_CAUSE, now });
}
