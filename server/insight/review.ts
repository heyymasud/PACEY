// Bahan ulasan dari DB, dan pilihan kalimatnya yang tersimpan di insight.sections (brief insight-alasan.md; FR-INS-02).
import type { Transaction } from "kysely";
import { isHrShown, isSoFar, isWristSensor, readChart, toHrSummary } from "../assessment";
import { readRideBike } from "../bike";
import { getConfig, getNumberConfig } from "../config";
import { asDate, dateText } from "../db/dates";
import type { DB } from "../db/types";
import { mondayOf } from "../program/week";
import type { SessionKind } from "../rules/program";
import { chooseReview, type HeavyCause, type PastRide, readPattern, renderReview, type ReviewChoice, type ReviewConfig, type ReviewFacts, type ReviewText } from "../rules/review";
import { ACTIVE_STATUSES } from "../session/status";
import { addDays, DAY_MINUTES, localClock } from "../time";
import { readInsightFacts, toMinutes } from "./facts";

const EASY_ZONE = 2;
const PAST_RIDES = 40;
const MIN_KM_FOR_CLIMB = 1;

type Found = NonNullable<Awaited<ReturnType<typeof readInsightFacts>>>;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
const round = (value: string | null) => (value === null ? null : Math.round(Number(value)));

/** Hanya satu ride di harinya, rekamannya baik, dan batas zonanya diketahui. */
function findPattern({ facts, hr }: Pick<Found, "facts" | "hr">, markerMin: number) {
  const { session, day, ride } = facts;
  const limit = hr?.limits[(session?.zoneTarget ?? EASY_ZONE) - 1];
  return hr && limit !== undefined && day.length === 1 && !ride.recording && !session?.hard ? readPattern(hr.perMinute, limit, markerMin) : null;
}

/** Sesi terjadwal sebelumnya, satu baris per sesi. */
async function readPast(trx: Transaction<DB>, ride: Found["ride"], wrist: boolean): Promise<PastRide[]> {
  const rows = await trx.selectFrom("activity as a").innerJoin("session as s", "s.id", "a.session_id").innerJoin("session_assessment as r", "r.session_id", "s.id")
    .select(["s.id", dateText("s.date").as("date"), "s.kind", "s.category", "s.zone_target", "a.moving_time_s", "a.elevation_m", "a.hr_quality", "a.hr_summary", "a.ride_kind", "r.zone_ratio"])
    .where("a.is_cycling", "=", true).where("s.date", "<", asDate(ride.date)).orderBy("s.date", "desc").orderBy("a.start_at").limit(PAST_RIDES).execute();
  const sessions = Map.groupBy(rows, ({ id }) => id);
  return [...sessions.values()].flatMap((rides) => {
    const [first] = rides;
    if (!first) return [];
    const isEasy = first.category === "santai";
    const above = rides.map((row) => (row.hr_quality === "ok" && isHrShown(row, wrist) && isEasy ? countAbove(row.hr_summary, first.zone_target ?? EASY_ZONE) : null));
    const climbs = rides.map(({ elevation_m }) => round(elevation_m));
    return [{
      date: first.date, daysAgo: daysBetween(first.date, ride.date), kind: first.kind as SessionKind, minutes: toMinutes(rides.reduce((sum, row) => sum + row.moving_time_s, 0)),
      climbM: climbs.includes(null) ? null : climbs.reduce<number>((sum, climb) => sum + (climb ?? 0), 0), aboveMin: above.includes(null) ? null : above.reduce<number>((sum, minutes) => sum + (minutes ?? 0), 0),
      easyPct: isEasy && first.zone_ratio !== null ? Math.floor(Number(first.zone_ratio) * 100) : null,
    }];
  });
}

/** Cara hitungnya sama dengan ride yang sedang diulas, supaya dua angkanya bisa dibandingkan. */
function countAbove(summary: unknown, zoneTarget: number): number | null {
  const chart = readChart(summary);
  const limit = chart?.limits?.[zoneTarget - 1];
  if (chart?.perMinute && limit !== undefined) return readPattern(chart.perMinute, limit, 1).aboveMin;
  const zoneS = toHrSummary(summary)?.zoneS ?? [];
  return zoneS.length === 0 ? null : toMinutes(zoneS.slice(zoneTarget).reduce((sum, seconds) => sum + seconds, 0));
}

async function readWeek(trx: Transaction<DB>, ride: Found["ride"]): Promise<ReviewFacts["week"]> {
  const monday = mondayOf(ride.date);
  const rides = await trx.selectFrom("activity").select("moving_time_s").where("is_cycling", "=", true).where("date_local", ">=", asDate(monday)).where("start_at", "<=", ride.start_at).execute();
  const sessions = await trx.selectFrom("session").select([dateText("date").as("date"), "status"]).where("status", "in", ACTIVE_STATUSES).where("category", "!=", "istirahat").where("date", ">=", asDate(monday)).where("date", "<", asDate(addDays(monday, 7))).execute();
  return { rides: rides.length, minutes: toMinutes(rides.reduce((sum, row) => sum + row.moving_time_s, 0)), planned: sessions.length, done: sessions.filter(({ date, status }) => status === "selesai" && date <= ride.date).length };
}

/** Sesi pertama setelah hari ride itu, juga bila sekarang sudah lewat: ulasannya bercerita dari hari ride-nya. */
async function readFollowing(trx: Transaction<DB>, date: string): Promise<ReviewFacts["next"]> {
  const row = await trx.selectFrom("session").select([dateText("date").as("date"), "kind", "duration_min"]).where("status", "in", ACTIVE_STATUSES).where("category", "!=", "istirahat").where("date", ">", asDate(date)).where("date", "<=", asDate(addDays(date, 6))).orderBy("date").orderBy("id").limit(1).executeTakeFirst();
  return row ? { date: row.date, kind: row.kind as SessionKind, minutes: row.duration_min } : null;
}

async function readLastCause(trx: Transaction<DB>, ride: Found["ride"], maxAgeDays: number): Promise<ReviewFacts["lastCause"]> {
  const row = await trx.selectFrom("activity").select(["heavy_cause", dateText("date_local").as("date")]).where("heavy_cause", "is not", null).where("start_at", "<", ride.start_at).where("date_local", "<", asDate(ride.date)).where("date_local", ">=", asDate(addDays(ride.date, -maxAgeDays))).orderBy("start_at", "desc").limit(1).executeTakeFirst();
  return row ? { cause: row.heavy_cause as HeavyCause, daysAgo: daysBetween(row.date, ride.date) } : null;
}

async function readHistory(trx: Transaction<DB>, ride: Found["ride"], limit: number): Promise<Pick<ReviewFacts, "history" | "heard">> {
  const rows = await trx.selectFrom("insight as i").innerJoin("activity as a", "a.id", "i.activity_id").select(["i.sections", "i.updated_at", dateText("a.date_local").as("date")]).where("i.status", "=", "siap").where("a.start_at", "<", ride.start_at).orderBy("a.start_at", "desc").limit(limit).execute();
  const choiceOf = ({ sections }: Pick<(typeof rows)[number], "sections">) => (sections as unknown as StoredReview).choice;
  const before = rows.find(({ date }) => date < ride.date);
  return { history: rows.map(choiceOf), heard: before && before.updated_at < ride.start_at ? choiceOf(before) : null };
}

async function isLongestSoFar(trx: Transaction<DB>, ride: Found["ride"], minRides: number): Promise<boolean> {
  const { rides, longest } = await trx.selectFrom("activity").select((eb) => [eb.fn.countAll<string>().as("rides"), eb.fn.max("moving_time_s").as("longest")]).where("is_cycling", "=", true).where("start_at", "<", ride.start_at).executeTakeFirstOrThrow();
  return Number(rides) >= minRides && toMinutes(ride.moving_time_s) > toMinutes(longest ?? 0);
}

/** null = tidak ada, bukan milik pengguna, atau bukan sepeda. */
export async function readReviewFacts(trx: Transaction<DB>, activityId: string, today: string) {
  const found = await readInsightFacts(trx, activityId);
  if (!found) return null;
  const { ride, facts, timezone } = found;
  const config = (await getConfig("ins.review")) as ReviewConfig;
  const wellness = await trx.selectFrom("wellness").select("sleep_s").where("date", "=", asDate(ride.date)).executeTakeFirst();
  const { bike } = await readRideBike(trx, ride);
  const start = localClock(ride.start_at, timezone).minutes;
  const review: ReviewFacts = {
    ...facts, config, soFar: facts.session !== null && isSoFar({ date: ride.date, today, isDurationOk: facts.session.durationOk }),
    zoneOkPct: Math.round((await getNumberConfig("ins.zone_ok_ratio")) * 100), hotC: await getNumberConfig("ins.heat_index_relax_c"),
    pattern: findPattern(found, config.marker_min), climbM: (facts.ride.km ?? 0) >= MIN_KM_FOR_CLIMB ? round(ride.elevation_m) : null, heatC: round(ride.heat_index_c), sleepMin: wellness?.sleep_s ? toMinutes(wellness.sleep_s) : null,
    startMin: start, endMin: (start + toMinutes(ride.elapsed_time_s ?? ride.moving_time_s)) % DAY_MINUTES,
    week: await readWeek(trx, ride), past: await readPast(trx, ride, await isWristSensor(trx)), isLongest: facts.day.length === 1 && (await isLongestSoFar(trx, ride, config.history_min_rides)),
    cause: ride.heavy_cause as HeavyCause | null, lastCause: await readLastCause(trx, ride, config.cause_max_age_days), bikeKg: bike?.weightKg ?? null,
    next: await readFollowing(trx, ride.date), ...(await readHistory(trx, ride, config.repeat_window)),
  };
  return { ...found, facts: review };
}

/** `basis` = keadaan saat dipilih; dipilih ulang hanya bila ini berubah, atau kalimatnya tidak cocok lagi. */
type StoredReview = { choice: ReviewChoice; basis: string };
const basisOf = ({ session, ride, cause, soFar, bikeKg }: ReviewFacts) => JSON.stringify([session?.label ?? null, ride.rpe, cause, soFar, bikeKg]);

/** Ulasan ride itu; dipilih sekali lalu disimpan. Ride sebelum akun terhubung tidak punya baris insight, jadi dihitung saat dibaca. */
export async function ensureReview(trx: Transaction<DB>, activityId: string, facts: ReviewFacts): Promise<ReviewText> {
  const row = await trx.selectFrom("insight").select(["status", "sections"]).where("activity_id", "=", activityId).executeTakeFirst();
  const stored = row?.status === "siap" ? (row.sections as unknown as StoredReview) : null;
  const kept = stored?.basis === basisOf(facts) ? renderReview(stored.choice, facts) : null;
  if (kept) return kept;
  const choice = chooseReview(facts, Number(activityId));
  const text = renderReview(choice, facts);
  if (!text) throw new Error("ulasan yang baru dipilih tidak bisa dirangkai");
  if (row) await trx.updateTable("insight").set({ status: "siap", sections: JSON.stringify({ choice, basis: basisOf(facts) } satisfies StoredReview), updated_at: new Date() }).where("activity_id", "=", activityId).execute();
  return text;
}
