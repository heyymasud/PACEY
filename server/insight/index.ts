// Halaman insight dan rasa ride (arsitektur § 8.3; FR-INS-02, FR-INS-04).
import type { Transaction } from "kysely";
import { z } from "zod";
import type { Block } from "../rules/program";
import { formatTimeOfDay, localClock } from "../time";
import { readRideStart } from "../weather";
import { assessDay, markInsightPending } from "../assessment";
import { readRideBike } from "../bike";
import { getNumberConfig } from "../config";
import { lockAthlete, withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readRideFueling } from "../fueling";
import { readRating } from "../rating";
import { OPEN_STATUSES } from "../session/status";
import { RPE_VALUES, type Rpe } from "../rules/compliance";
import { describeLimits, describeNotes } from "../rules/insight";
import { HEAVY_CAUSES, type HeavyCause } from "../rules/review";
import { buildDetails, listReasons } from "../rules/review-detail";
import { toKmh } from "./facts";
import { ensureReview, readReviewFacts } from "./review";

export class RideNotFoundError extends Error {}

export const rpeSchema = z.object({ rpe: z.enum(RPE_VALUES) });

/** Sesi berikutnya setelah hari ride itu dan mulai hari ini; null = tidak ada, atau program terkunci. */
async function readNextSession(trx: Transaction<DB>, rideDate: string, today: string) {
  const from = rideDate >= today ? rideDate : today;
  const row = await trx.selectFrom("session").select(["id", dateText("date").as("date"), "kind", "duration_min", "blocks", "zone_target", "ride_time"]).where("status", "in", OPEN_STATUSES).where("category", "!=", "istirahat")
    .where("date", ">=", asDate(from)).where("date", ">", asDate(rideDate)).orderBy("date").orderBy("id").limit(1).executeTakeFirst();
  return row ? { id: row.id, date: row.date, kind: row.kind, durationMin: row.duration_min, blocks: row.blocks as unknown as Block[], zoneTarget: row.zone_target, rideTime: formatTimeOfDay(await readRideStart(trx, row.ride_time)) } : null;
}

/** Sesi berat yang diganti santai karena ride ini (BR-PRG-06). */
async function readProgramChange(trx: Transaction<DB>, activityId: string) {
  const row = await trx.selectFrom("session as s").innerJoin("session as o", "o.id", "s.replaces_session_id").where("s.cause", "=", `ride:${activityId}`)
    .select([dateText("s.date").as("date"), "o.kind as from_kind", "o.duration_min as from_min", "s.kind", "s.duration_min"]).limit(1).executeTakeFirst();
  return row ? { date: row.date, from: { kind: row.from_kind, durationMin: row.from_min }, to: { kind: row.kind, durationMin: row.duration_min } } : null;
}

/** "Yang bikin berat apa?" hanya untuk ride yang seharusnya tidak berat. */
const canAskCause = (rpe: Rpe | null, isHard: boolean) => (rpe === "berat" || rpe === "sangat_berat") && !isHard;

export async function loadInsight(userId: string, activityId: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const { date: today } = await readLocalClock(trx, now);
    const found = await readReviewFacts(trx, activityId, today);
    if (!found) throw new RideNotFoundError();
    const { ride, facts, timezone, zones, hr } = found;
    const { session, soFar, pattern } = facts;
    const durationOkPct = Math.round((await getNumberConfig("ins.duration_ok_ratio")) * 100);
    const { bikes, bike } = await readRideBike(trx, ride);
    return {
      id: ride.id, intervalsId: ride.intervals_id, date: ride.date,
      startTime: formatTimeOfDay(localClock(ride.start_at, timezone).minutes),
      assessment: session && {
        label: session.label, kind: session.kind, planMin: session.planMin, riddenMin: session.riddenMin, hard: session.hard, zoneTarget: session.zoneTarget, soFar,
        /** Yang dinilai cuma waktunya (BR-INS-06). */
        timeOnly: session.zoneOk === null && !facts.flags.includes("mtb_pergelangan"),
      },
      text: await ensureReview(trx, activityId, facts),
      reasons: listReasons(facts, durationOkPct),
      details: buildDetails(facts, durationOkPct),
      /** Bagian terpanjang di atas zona santai, untuk grafik sesi santai. */
      marker: session && !session.hard && !soFar ? pattern?.longest ?? null : null,
      limitations: describeLimits(facts),
      notes: describeNotes(facts),
      ride: { ...facts.ride, kmh: ride.avg_speed_ms === null ? null : toKmh(ride.avg_speed_ms), zones, hr, cause: facts.cause, canAskCause: canAskCause(facts.ride.rpe, session?.hard ?? false), bikeId: bike?.id ?? null },
      bikes,
      dayRides: facts.day.length,
      fueling: await readRideFueling(trx, facts.ride.minutes),
      programChange: await readProgramChange(trx, activityId),
      nextSession: await readNextSession(trx, ride.date, today),
      rating: await readRating(trx, "insight", activityId),
    };
  });
}

/** Rasa ride 1 tap; label sesinya dihitung ulang dan ulasannya dipilih ulang. */
export async function saveRpe(userId: string, activityId: string, rpe: Rpe): Promise<void> {
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const ride = await trx.selectFrom("activity").select(["session_id", "rpe"]).where("id", "=", activityId).where("is_cycling", "=", true).executeTakeFirst();
    if (!ride) throw new RideNotFoundError();
    if (ride.rpe === rpe) return; // tap ulang: ulasan yang sudah jadi tidak dibuang
    await trx.updateTable("activity").set({ rpe, ...(rpe === "ringan" || rpe === "pas" ? { heavy_cause: null } : {}) }).where("id", "=", activityId).execute();
    if (ride.session_id) await assessDay(trx, userId, ride.session_id);
    await markInsightPending(trx, activityId);
  });
}

export const causeSchema = z.object({ cause: z.enum(HEAVY_CAUSES) });

/** Jawaban "Yang bikin berat apa?"; ulasannya dipilih ulang saat dibaca. */
export async function saveCause(userId: string, activityId: string, cause: HeavyCause): Promise<void> {
  await withUser(userId, async (trx) => {
    const { numUpdatedRows } = await trx.updateTable("activity").set({ heavy_cause: cause }).where("id", "=", activityId).where("is_cycling", "=", true).where("rpe", "in", ["berat", "sangat_berat"]).executeTakeFirst();
    if (Number(numUpdatedRows) === 0) throw new RideNotFoundError();
  });
}

export const rideBikeSchema = z.object({ bikeId: z.string().regex(/^\d{1,18}$/) });

/** Sepeda milik pengguna lain tidak terlihat (RLS), jadi sama dengan tidak ada. */
export async function saveRideBike(userId: string, activityId: string, bikeId: string): Promise<void> {
  await withUser(userId, async (trx) => {
    const bike = await trx.selectFrom("bike").select("id").where("id", "=", bikeId).executeTakeFirst();
    if (!bike) throw new RideNotFoundError();
    const { numUpdatedRows } = await trx.updateTable("activity").set({ bike_id: bikeId }).where("id", "=", activityId).where("is_cycling", "=", true).executeTakeFirst();
    if (Number(numUpdatedRows) === 0) throw new RideNotFoundError();
  });
}
