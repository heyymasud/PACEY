// Penyusunan program mingguan: fakta → pagar → AI → validasi → simpan (arsitektur § 2.3; FR-PRG-01, BR-PRG-14, AC-PRG-03).
import type { Transaction } from "kysely";
import { AiUnavailableError, generateJson, type GenerateJson } from "../ai/client";
import { draftWeek, type ProgramFacts, type WeekDraft } from "../ai/program";
import { readVoice, type Voice } from "../ai/voice";
import { loadProgramConfig } from "../config/program";
import { lockAthlete, withUser } from "../db";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { logger } from "../logger";
import { ONBOARDING_DONE, PROGRAM_STEP } from "../profile/onboarding";
import { buildConstraints, type Constraints, SESSION_LIBRARY } from "../rules/program";
import { OPEN_STATUSES } from "../session/status";
import { addDays } from "../time";
import { reviewWeek, templateWeek } from "./explain";
import { isWeekGutted } from "./gutted";
import { type PlanInputs, readPlanInputs } from "./inputs";
import { saveWeeklyReport } from "./report";
import { targetWeekStart } from "./week";

export type PlanOutcome = "tersusun" | "sudah_ada" | "terkunci" | "dijeda";
export type PlanOptions = {
  /** Susun ulang sisa minggu walau programnya sudah ada (kunci dibuka). */
  replan?: boolean;
  now?: Date;
  /** Anggaran waktu untuk semua percobaan AI; habis → cadangan. */
  aiTimeoutMs?: number;
  generate?: GenerateJson;
};
type PlannedWeek = WeekDraft & { source: "ai" | "fallback" };

const WORKER_AI_TIMEOUT_MS = 180_000;

async function composeWeek(facts: ProgramFacts, c: Constraints, { userId, voice, aiTimeoutMs, generate }: { userId: string; voice: Voice; aiTimeoutMs: number; generate: GenerateJson }): Promise<PlannedWeek> {
  const hasRideDay = c.maxMinutes.some((minutes) => minutes > 0);
  if (hasRideDay) {
    try {
      const draft = await draftWeek(facts, c, { userId, voice, signal: AbortSignal.timeout(aiTimeoutMs), generate });
      // Tanpa ulasan, laporan mingguan dan notifikasinya tidak terbit: dilengkapi dari template.
      if (draft) return { ...draft, review: draft.review ?? (facts.lastWeek && reviewWeek(facts.lastWeek)), source: "ai" };
    } catch (error) {
      if (!(error instanceof AiUnavailableError)) throw error;
      logger.warn({ userId, reason: error.message }, "AI program tidak tersedia, memakai cadangan");
    }
  }
  return { ...templateWeek(c, facts.lastWeek), source: "fallback" };
}

async function readState(trx: Transaction<DB>, userId: string, weekStart: string, today: string) {
  const athlete = await trx.selectFrom("athlete").select("locked_reason").executeTakeFirstOrThrow();
  const pause = await trx.selectFrom("pause").select("id").where("ended_at", "is", null).executeTakeFirst();
  const week = await trx.selectFrom("program_week").select("id").where("week_start", "=", asDate(weekStart)).executeTakeFirst();
  return { locked: athlete.locked_reason !== null, paused: pause !== undefined, exists: week !== undefined, gutted: week !== undefined && (await isWeekGutted(trx, userId, weekStart, today)) };
}

function blockedOutcome(state: Awaited<ReturnType<typeof readState>>, replan: boolean): PlanOutcome | null {
  if (state.locked) return "terkunci"; // BR-PRG-12
  if (state.paused) return "dijeda"; // BR-PRG-08: minggu jeda tidak dihitung, jadi tidak ada baris program_week
  return state.exists && !state.gutted && !replan ? "sudah_ada" : null;
}

async function saveWeek(trx: Transaction<DB>, userId: string, weekStart: string, { firstDate, facts }: PlanInputs, c: Constraints, week: PlannedWeek): Promise<void> {
  const values = { phase: c.phase, cycle_no: c.cycleNo, week_in_cycle: c.weekInCycle, explanation: week.explanation, source: week.source };
  const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: weekStart, ...values })
    .onConflict((oc) => oc.columns(["user_id", "week_start"]).doUpdateSet(values)).returning("id").executeTakeFirstOrThrow();
  await trx.updateTable("session").set({ status: "dibatalkan", updated_at: new Date() }).where("program_week_id", "=", id)
    .where("date", ">=", asDate(firstDate)).where("status", "in", OPEN_STATUSES).execute();
  // Hari event bukan sesi dan bukan istirahat: isinya event itu sendiri.
  const sessions = week.sessions.filter(({ weekday }) => !c.events.some((event) => event.weekday === weekday));
  if (sessions.length > 0) {
    await trx.insertInto("session").values(sessions.map((s) => ({
      program_week_id: id, user_id: userId, date: addDays(weekStart, s.weekday), kind: s.kind, category: SESSION_LIBRARY[s.kind].category,
      duration_min: s.durationMin, zone_target: s.zoneTarget, blocks: JSON.stringify(s.blocks), explanation: s.explanation, changed_by: week.source === "ai" ? "ai" : "sistem",
    }))).execute();
  }
  if (facts.lastWeek && week.review) {
    await saveWeeklyReport(trx, userId, addDays(weekStart, -7), { ...facts.lastWeek, review: week.review, nextWeek: week.explanation }, week.source);
  }
}

/** Susun minggu `weekStart` mulai hari ini. AI dipanggil di luar transaksi; keadaan dicek ulang di bawah kunci baris sebelum menyimpan. */
export async function planWeek(userId: string, weekStart: string, options: PlanOptions = {}): Promise<PlanOutcome> {
  const { replan = false, now = new Date(), aiTimeoutMs = WORKER_AI_TIMEOUT_MS, generate = generateJson } = options;
  const config = await loadProgramConfig();
  const prepared = await withUser(userId, async (trx) => {
    const { date: today } = await readLocalClock(trx, now);
    const state = await readState(trx, userId, weekStart, today);
    return blockedOutcome(state, replan) ?? { ...(await readPlanInputs(trx, weekStart, today, config)), today, exists: state.exists, voice: await readVoice(trx) };
  });
  if (typeof prepared === "string") return prepared;

  const constraints = buildConstraints(prepared.input);
  // Menyusun ulang minggu yang sudah ada: laporan minggu sebelumnya sudah dibuat.
  const facts = prepared.exists ? { ...prepared.facts, lastWeek: null } : prepared.facts;
  const week = await composeWeek(facts, constraints, { userId, voice: prepared.voice, aiTimeoutMs, generate });

  return withUser(userId, async (trx) => {
    await lockAthlete(trx);
    const blocked = blockedOutcome(await readState(trx, userId, weekStart, prepared.today), replan);
    if (blocked) return blocked;
    await saveWeek(trx, userId, weekStart, { ...prepared, facts }, constraints, week);
    return "tersusun";
  });
}

/** Job weekly.plan: Minggu 19.00 menyusun minggu depan; di waktu lain mengejar minggu berjalan yang belum ada atau menyusun ulang sisanya. */
export async function runWeeklyPlan(userId: string, options: PlanOptions = {}): Promise<PlanOutcome | "onboarding"> {
  const now = options.now ?? new Date();
  const { done, clock } = await withUser(userId, async (trx) => {
    const { onboarding_step } = await trx.selectFrom("athlete").select("onboarding_step").executeTakeFirstOrThrow();
    // Susun ulang (izin dokter) juga berlaku di layar terakhir onboarding, setelah program pertama ada.
    return { done: onboarding_step >= ONBOARDING_DONE || (options.replan === true && onboarding_step > PROGRAM_STEP), clock: await readLocalClock(trx, now) };
  });
  return done ? planWeek(userId, targetWeekStart(clock), { ...options, now }) : "onboarding";
}
