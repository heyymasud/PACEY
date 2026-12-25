// Tool chat → kartu usulan yang sudah lolos mesin aturan, atau penolakan dengan pilihan yang sah (FR-CHT-03, BR-CHT-02, EC-CHT-01, BR-SAF-06).
// Kalimatnya dari sini, bukan dari AI, jadi tidak pernah berselisih dengan kartunya.
import { t } from "../i18n";
import type { Transaction } from "kysely";
import type { z } from "zod";
import type { toolSchemas } from "../ai/chat-prompt";
import { getNumberConfig } from "../config";
import { withUser } from "../db";
import { asDate } from "../db/dates";
import { readLocalClock } from "../db/local-clock";
import type { DB } from "../db/types";
import { readMainEventFrom } from "../event/read";
import { saveMemory } from "../memory";
import { describesSession, mentions, readDayWishes, readOrigins } from "../rules/chat-wish";
import { assessPain } from "../rules/pain";
import { SESSION_LIBRARY } from "../rules/program";
import { nameDate, nameDay, nameSession } from "../rules/session-names";
import { proposeReplacement, rest, shorten } from "../rules/session-change";
import { type CardContent, insertCard } from "../session/cards";
import { assertChangeable, isChangeable, lockForChange, readContext } from "../session/context";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "../session/errors";
import { assertCanMove, findMoveDates, readFreeDays } from "../session/move";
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
    if (error instanceof SessionNotFoundError) return refuse(t(GONE));
    if (error instanceof SessionStateError || error instanceof RuleViolationError) return refuse(error.message);
    throw error;
  }
}

async function addCard(trx: Transaction<DB>, userId: string, content: CardContent, now: Date): Promise<CardView> {
  return { ...content, id: await insertCard(trx, userId, content, now), status: "pending" };
}

/** Hari sesudahnya yang terdekat; kalau tidak ada, hari sebelumnya yang terdekat. */
const nearest = (dates: string[], from: string) => dates.find((date) => date > from) ?? dates.at(-1);
const listDays = (dates: string[]) => ` ${dates.length > 0 ? t("Yang masih bisa: {days}.", { days: dates.map(nameDate).join(", ") }) : t("Tidak ada hari lain yang bisa di minggu itu. Mau kubuatkan versi yang lebih ringan?")}`;

const weekOf = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

/** Sesi yang harinya disebut sebagai asal ("geser sesi Minggu ke Sabtu") menang atas pilihan AI. "Besok aku lembur", lalu "geser ke Sabtu aja": bila sesi pilihan AI tidak pernah disebut harinya atau jenisnya, yang dimaksud sesi di hari berhalangan. */
async function readMeantSession(trx: Transaction<DB>, pickedId: string, said: string[], now: Date) {
  const picked = await readContext(trx, pickedId, now);
  const { session, sessions, today, monday } = picked;
  const message = said.at(-1) ?? "";
  if (describesSession(message)) return picked;
  const origins = readOrigins(message, weekOf(monday), today);
  if (origins.includes(session.date)) return picked;
  const named = origins.length === 1 ? sessions.find(({ date }) => date === origins[0]) : undefined;
  if (named) return readContext(trx, named.id, now);
  if (said.some((text) => mentions(text, session.date, today))) return picked;
  const { busy } = readDayWishes(said, weekOf(monday), session.date, today);
  const meant = sessions.filter((other) => busy.includes(other.date) && other.date !== session.date && isChangeable({ session: other, today }));
  return meant.length === 1 && meant[0] ? readContext(trx, meant[0].id, now) : picked;
}

/**
 * Geser ke hari yang berisi sesi berarti bertukar, jadi sesi lain masuk ke hari asalnya. Itu hanya diusulkan bila hari tujuannya disebut pengguna
 * dan hari asalnya bukan hari yang tidak bisa. Hari yang dipilih sistem harus kosong dan cocok dengan jadwal. `said` = beberapa pesan pengguna, yang terakhir pesan ini.
 */
export const proposeMove = (userId: string, { session_id, new_date }: Args<"propose_move_session">, said: string[], now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  await lockForChange(trx);
  const context = await readMeantSession(trx, session_id, said, now);
  assertChangeable(context);
  const { id: sessionId, kind, durationMin, date } = context.session;
  const kindOn = (day: string) => context.sessions.find((other) => other.date === day)?.kind ?? null;
  const isEmpty = (day: string) => [null, "istirahat"].includes(kindOn(day));
  const { busy, avoided, asked, askedBefore } = readDayWishes(said, weekOf(context.monday), date, context.today);
  const isOriginBusy = busy.includes(date);
  const dates = (await findMoveDates(trx, context)).filter((day) => !avoided.includes(day));
  const offered = isOriginBusy ? dates.filter(isEmpty) : dates;
  const free = (await readFreeDays(trx, context)).filter((day) => dates.includes(day));
  // Hari yang diminta pengguna menang atas pilihan AI, kecuali AI memilih hari lain yang juga disebut ("ke Jumat eh maksudku Sabtu"): itu ditanyakan.
  const isCorrected = new_date !== null && new_date !== date && !asked.includes(new_date) && !busy.includes(new_date) && mentions(said.at(-1) ?? "", new_date, context.today);
  const wished = asked.length === 1 && !isCorrected ? asked[0] : [...asked, ...askedBefore].find((day) => day === new_date && !avoided.includes(day));
  if (wished && !dates.includes(wished)) {
    const reason = await assertCanMove(trx, context, wished).then(() => "", (error: unknown) => { if (error instanceof RuleViolationError || error instanceof SessionStateError) return error.message; throw error; });
    return refuse(`${reason}${listDays(offered)}`);
  }
  const isUnclear = !wished && offered.length > 0 && (new_date === null ? asked.length > 1 : avoided.includes(new_date) && !busy.includes(new_date));
  const target = isUnclear ? undefined : [wished, new_date].find((day) => day && (day === wished ? offered : free).includes(day)) ?? nearest(free, date);
  const wishedKind = wished && !offered.includes(wished) ? kindOn(wished) : null;
  const why = wishedKind ? `${t("Kalau ditukar, {session} justru pindah ke {day}, hari yang kamu tidak bisa.", { session: nameSession({ kind: wishedKind, durationMin: 0 }), day: nameDay(date) })} ` : "";
  if (target) return { text: `${why}${t(PROPOSED)}`, card: await addCard(trx, userId, { kind: "geser", payload: { sessionId, from: { kind, durationMin, date }, to: { date: target, swapKind: kindOn(target) } } }, now) };
  if (!isOriginBusy || isUnclear) return refuse(offered.length > 0 ? t("{session} hari {day} mau digeser ke hari apa? Kalau harinya berisi sesi, keduanya bertukar. Yang bisa: {days}.", { session: nameSession({ kind, durationMin }), day: nameDay(date), days: offered.map(nameDate).join(", ") }) : `${t("Sesi ini belum bisa digeser.")}${listDays([])}`);
  const card = await proposeCard(trx, userId, sessionId, () => rest(t("Hari itu kamu berhalangan. Istirahat saja, tidak perlu dikejar.")), now);
  return { text: `${why}${t("Tidak ada hari kosong lain di jadwalmu minggu itu, jadi kuusulkan istirahat.")} ${t(PROPOSED)}`, card: { ...card, status: "pending" } };
}));

export const proposeReplace = (userId: string, { session_id, reason, max_minutes }: Args<"propose_replace_session">, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  const choose = (session: Parameters<Parameters<typeof proposeCard>[3]>[0]) => {
    if (reason !== "waktu" || max_minutes === null || max_minutes >= session.durationMin) return proposeReplacement(session, reason);
    if (max_minutes < SESSION_LIBRARY.pemulihan.min) return rest(t("Waktunya terlalu singkat untuk sesi ini. Istirahat saja, tidak perlu dikejar."));
    return shorten(session, max_minutes / session.durationMin, t("Versi singkat supaya muat di waktumu."), Math.floor);
  };
  return { text: t(PROPOSED), card: { ...(await proposeCard(trx, userId, session_id, choose, now)), status: "pending" } };
}));

export const proposePause = (userId: string, payload: Args<"propose_pause">, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  if (await isProgramStopped(trx)) return refuse(t("Programmu memang sedang tidak berjalan, jadi tidak perlu dijeda."));
  return { text: `${t(PROPOSED)} ${t("Selama dijeda tidak ada sesi yang dihitung terlewat.")}`, card: await addCard(trx, userId, { kind: "jeda", payload }, now) };
}));

export const proposeResume = (userId: string, now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  await lockForChange(trx);
  if (!(await isProgramStopped(trx))) return refuse(t("Programmu sudah berjalan, tidak perlu dilanjutkan lagi."));
  return { text: `${t(PROPOSED)} ${t("Minggu pertamanya dibuat lebih ringan.")}`, card: await addCard(trx, userId, { kind: "lanjut", payload: {} }, now) };
}));

/** Jaraknya tertulis sebagai angka di pesan pengguna, bukan tebakan AI. */
const saysKm = (text: string, km: number) => (text.match(/\d+(?:[.,]\d+)?/g) ?? []).some((number) => Number(number.replace(",", ".")) === km);

/** Event utama hanya bila belum ada; menggantinya dilakukan pengguna sendiri di halaman Event (BR-EVT-01). */
export const proposeEvent = (userId: string, { name, date, kind, distance_km, elevation_m }: Args<"propose_event">, said: string[], now: Date) => explainRefusal(() => withUser(userId, async (trx) => {
  const { date: today } = await readLocalClock(trx, now);
  if (!said.some((text) => saysKm(text, distance_km))) return refuse(t("Berapa km jarak event-nya? Setelah itu kubuatkan usulannya."));
  if (date < today || !said.some((text) => mentions(text, date, today))) return refuse(t("Tanggal berapa event-nya? Sebutkan tanggal dan bulannya, misalnya 14 Maret."));
  const isMain = (await readMainEventFrom(trx, today)) === null;
  const card = await addCard(trx, userId, { kind: "event", payload: { name, date, kind, distanceKm: distance_km, elevationM: elevation_m, isMain } }, now);
  return { text: `${t("Ini usulannya. Event-nya baru dicatat setelah kamu tekan Setuju.")}${isMain ? "" : ` ${t("Kamu sudah punya event utama, jadi yang ini dihitung sebagai event latihan.")}`}`, card };
}));

/** Tanggal mulai, bukan lamanya: ingatan dibaca lagi berbulan-bulan kemudian. */
const describePain = ({ location, character, duration_days, swelling }: Args<"report_pain">, today: string) => {
  const since = addDays(today, -Math.round(duration_days));
  return t(swelling ? "Nyeri {character} di {location} sejak {date}, bengkak" : "Nyeri {character} di {location} sejak {date}", { character: t(character), location, date: `${nameDate(since)} ${since.slice(0, 4)}` });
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
  if (isStopped) return { text: advice.seeDoctor ? t("Periksakan ke dokter atau fisioterapis sebelum gowes lagi.") : t("Istirahatkan dulu selagi programmu berhenti."), card: null, ...remembered };
  if (advice.action === "ringankan" && !nextId) return { text: advice.message, card: null, ...remembered };
  const proposal = advice.action === "jeda" || !nextId ? await proposePause(userId, { reason: "cedera" }, now) : await proposeReplace(userId, { session_id: nextId, reason: "capek", max_minutes: null }, now);
  return { ...proposal, text: `${advice.message} ${proposal.text}`, ...remembered };
}
