// Halaman insight dan rasa ride (arsitektur § 8.3; FR-INS-02, FR-INS-04).
import type { Transaction } from "kysely";
import { z } from "zod";
import type { InsightDraft } from "../ai/insight-check";
import type { Block } from "../rules/program";
import { formatTimeOfDay, localClock } from "../time";
import { readRideStart } from "../weather";
import { assessDay, isSoFar, markInsightPending } from "../assessment";
import { lockAthlete, withUser } from "../db";
import { asDate, dateText } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readRideFueling } from "../fueling";
import { readRating } from "../rating";
import { OPEN_STATUSES } from "../session/status";
import { RPE_VALUES, type Rpe } from "../rules/compliance";
import { describeLimits, describeNotes, type InsightText, templateInsight } from "../rules/insight";
import { readInsightFacts, toKmh } from "./facts";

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

/** Tulisan AI hanya dipakai bila dibuat untuk label yang sama dengan label sekarang. */
function pickText(stored: { status: string; sections: unknown } | undefined, label: string | null, fallback: InsightText): InsightText {
  if (stored?.status !== "ai_ok") return fallback;
  const draft = stored.sections as InsightDraft;
  return draft.label === label ? { assessment: draft.assessment, good: draft.good, improve: draft.improve, comparison: fallback.comparison } : fallback;
}

export async function loadInsight(userId: string, activityId: string, now = new Date()) {
  return withUser(userId, async (trx) => {
    const found = await readInsightFacts(trx, activityId);
    if (!found) throw new RideNotFoundError();
    const { ride, facts, timezone, zones, hr } = found;
    const stored = await trx.selectFrom("insight").select(["status", "sections"]).where("activity_id", "=", activityId).executeTakeFirst();
    const { date: today } = await readLocalClock(trx, now);
    const { session } = facts;
    /** Harinya belum selesai dan waktunya belum terpenuhi: hasil sementara. */
    const soFar = session !== null && isSoFar({ date: ride.date, today, isDurationOk: session.durationOk });
    const text = pickText(stored, session?.label ?? null, templateInsight(facts));
    return {
      id: ride.id, intervalsId: ride.intervals_id, date: ride.date,
      startTime: formatTimeOfDay(localClock(ride.start_at, timezone).minutes),
      /** null = ride sebelum akun terhubung: tidak menunggu ulasan coach. */
      status: (stored?.status ?? null) as "pending" | "ai_ok" | "fallback" | null,
      assessment: session && {
        label: session.label, kind: session.kind, planMin: session.planMin, riddenMin: session.riddenMin, zonePct: session.zonePct, hard: session.hard, zoneTarget: session.zoneTarget, soFar,
      },
      // Selama harinya belum selesai, sarannya tidak boleh soal waktu yang kurang.
      text: soFar ? { ...text, improve: templateInsight({ ...facts, session: { ...session, durationOk: true } }).improve } : text,
      limitations: describeLimits(facts),
      notes: describeNotes(facts),
      ride: { ...facts.ride, kmh: ride.avg_speed_ms === null ? null : toKmh(ride.avg_speed_ms), zones, hr },
      dayRides: facts.day.length,
      fueling: await readRideFueling(trx, facts.ride.minutes),
      programChange: await readProgramChange(trx, activityId),
      nextSession: await readNextSession(trx, ride.date, today),
      rating: await readRating(trx, "insight", activityId),
    };
  });
}

/** Rasa ride 1 tap; label sesinya dihitung ulang dan ulasannya ditulis ulang. */
export async function saveRpe(userId: string, activityId: string, rpe: Rpe): Promise<void> {
  await withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const ride = await trx.selectFrom("activity").select(["session_id", "rpe"]).where("id", "=", activityId).where("is_cycling", "=", true).executeTakeFirst();
    if (!ride) throw new RideNotFoundError();
    if (ride.rpe === rpe) return; // tap ulang: ulasan yang sudah jadi tidak dibuang
    await trx.updateTable("activity").set({ rpe }).where("id", "=", activityId).execute();
    if (ride.session_id) await assessDay(trx, userId, ride.session_id);
    await markInsightPending(trx, activityId);
  });
}
