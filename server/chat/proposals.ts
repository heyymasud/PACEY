// Tool chat → kartu usulan yang sudah lolos mesin aturan, atau penolakan dengan pilihan yang sah (FR-CHT-03, BR-CHT-02, EC-CHT-01, BR-SAF-06).
// Kalimatnya dari sini, bukan dari AI, jadi tidak pernah berselisih dengan kartunya.
import type { Transaction } from "kysely";
import type { z } from "zod";
import type { toolSchemas } from "../ai/chat-prompt";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { saveMemory } from "../memory";
import { assessPain } from "../rules/pain";
import { SESSION_LIBRARY } from "../rules/program";
import { nameDate } from "../rules/session-names";
import { proposeReplacement, rest, shorten } from "../rules/session-change";
import { type CardContent, insertCard } from "../session/cards";
import { assertChangeable, lockForChange, readContext } from "../session/context";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "../session/errors";
import { assertCanMove, findMoveDates } from "../session/move";
import { proposeCard } from "../session/replace";
import { OPEN_STATUSES } from "../session/status";
import { isProgramStopped } from "../safety";
import { addDays } from "../time";

export type CardView = CardContent & { id: string; status: string };
export type Proposal = { text: string; card: CardView | null; memory?: string };
type Args<T extends keyof typeof toolSchemas> = z.infer<(typeof toolSchemas)[T]>;

const PROPOSED = "Ini usulannya. Programmu baru berubah setelah kamu tekan Setuju.";
const GONE = "Sesi itu sudah tidak ada di programmu. Sebutkan harinya, nanti kucarikan lagi.";
const refuse = (text: string): Proposal => ({ text, card: null });

/** Aturan yang dilanggar menjadi jawaban, bukan galat. */
async function explainRefusal(work: () => Promise<Proposal>): Promise<Proposal> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof SessionNotFoundError) return refuse(GONE);
    if (error instanceof SessionStateError || error instanceof RuleViolationError) return refuse(error.message);
    throw error;
  }
}

async function addCard(trx: Transaction<DB>, userId: string, content: CardContent, now: Date): Promise<CardView> {
  return { ...content, id: await insertCard(trx, userId, content, now), status: "pending" };
}

/** Hari sesudahnya yang terdekat; kalau tidak ada, hari sebelumnya yang terdekat. */
const nearest = (dates: string[], from: string) => dates.find((date) => date > from) ?? dates.at(-1);
const listDays = (dates: string[]) => (dates.length > 0 ? ` Yang masih bisa: ${dates.map(nameDate).join(", ")}.` : " Tidak ada hari lain yang bisa di minggu itu. Mau kubuatkan versi yang lebih ringan?");

export const proposeMove = (userId: string, { session_id, new_date }: Args<"propose_move_session">, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  await lockForChange(trx);
  const context = await readContext(trx, session_id, now);
  assertChangeable(context);
  const dates = await findMoveDates(trx, context);
  const target = new_date ?? nearest(dates, context.session.date);
  if (!target || !dates.includes(target)) {
    const reason = target ? await assertCanMove(trx, context, target).then(() => "", (error: unknown) => { if (error instanceof RuleViolationError || error instanceof SessionStateError) return error.message; throw error; }) : "Sesi ini belum bisa digeser.";
    return refuse(`${reason}${listDays(dates)}`);
  }
  const { kind, durationMin, date } = context.session;
  const swapKind = context.sessions.find((other) => other.date === target)?.kind ?? null;
  return { text: PROPOSED, card: await addCard(trx, userId, { kind: "geser", payload: { sessionId: session_id, from: { kind, durationMin, date }, to: { date: target, swapKind } } }, now) };
}));

export const proposeReplace = (userId: string, { session_id, reason, max_minutes }: Args<"propose_replace_session">, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  const choose = (session: Parameters<Parameters<typeof proposeCard>[3]>[0]) => {
    if (reason !== "waktu" || max_minutes === null || max_minutes >= session.durationMin) return proposeReplacement(session, reason);
    if (max_minutes < SESSION_LIBRARY.pemulihan.min) return rest("Waktunya terlalu singkat untuk sesi ini. Istirahat saja, tidak perlu dikejar.");
    return shorten(session, max_minutes / session.durationMin, "Versi singkat supaya muat di waktumu.", Math.floor);
  };
  return { text: PROPOSED, card: { ...(await proposeCard(trx, userId, session_id, choose, now)), status: "pending" } };
}));

export const proposePause = (userId: string, payload: Args<"propose_pause">, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  if (await isProgramStopped(trx)) return refuse("Programmu memang sedang tidak berjalan, jadi tidak perlu dijeda.");
  return { text: `${PROPOSED} Selama dijeda tidak ada sesi yang dihitung terlewat.`, card: await addCard(trx, userId, { kind: "jeda", payload }, now) };
}));

export const proposeResume = (userId: string, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  await lockForChange(trx);
  if (!(await isProgramStopped(trx))) return refuse("Programmu sudah berjalan, tidak perlu dilanjutkan lagi.");
  return { text: `${PROPOSED} Minggu pertamanya dibuat lebih ringan.`, card: await addCard(trx, userId, { kind: "lanjut", payload: {} }, now) };
}));

/** Tanggal mulai, bukan lamanya: ingatan dibaca lagi berbulan-bulan kemudian. */
const describePain = ({ location, character, duration_days, swelling }: Args<"report_pain">, today: string) => {
  const since = addDays(today, -Math.round(duration_days));
  return `Nyeri ${character} di ${location} sejak ${nameDate(since)} ${since.slice(0, 4)}${swelling ? ", bengkak" : ""}`;
};

/** BR-SAF-06: saran dari aturan, lalu usul jeda atau sesi terdekat diringankan. Keluhannya ikut diingat (FR-CHT-04). */
export async function handlePain(userId: string, report: Args<"report_pain">, now: Date): Promise<Proposal> {
  const advice = assessPain({ character: report.character, durationDays: report.duration_days, swelling: report.swelling }, await getNumberConfig("saf.pain_doctor_after_days"));
  const { nextId, isStopped, isSaved, memory } = await withUser(userId, async (trx) => {
    const { date } = await readLocalClock(trx, now);
    const memory = describePain(report, date);
    const isSaved = await saveMemory(trx, userId, { category: "cedera", content: memory }, now);
    const next = await trx.selectFrom("session").select("id").where("status", "in", OPEN_STATUSES).where("category", "!=", "istirahat").where("date", ">=", asDate(date)).orderBy("date").orderBy("id").limit(1).executeTakeFirst();
    return { nextId: next?.id, isStopped: await isProgramStopped(trx), isSaved, memory };
  });
  const remembered = isSaved ? { memory } : {};
  if (isStopped) return { text: advice.seeDoctor ? "Periksakan ke dokter atau fisioterapis sebelum gowes lagi." : "Istirahatkan dulu selagi programmu berhenti.", card: null, ...remembered };
  if (advice.action === "ringankan" && !nextId) return { text: advice.message, card: null, ...remembered };
  const proposal = advice.action === "jeda" || !nextId ? await proposePause(userId, { reason: "cedera" }, now) : await proposeReplace(userId, { session_id: nextId, reason: "capek", max_minutes: null }, now);
  return { ...proposal, text: `${advice.message} ${proposal.text}`, ...remembered };
}
