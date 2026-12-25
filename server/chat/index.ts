// Alur satu pesan chat: bendera merah → simpan → AI → pemeriksa kalimat → kartu (arsitektur § 2.4, § 8.4; FR-CHT-01/02/03/07, BR-SAF-03).
import { t } from "../i18n";
import { z } from "zod";
import { buildChatSystem, buildTools, toolSchemas, wrapData } from "../ai/chat-prompt";
import { AiInvalidOutputError, AiLimitError, AiUnavailableError, type ChatAnswer, type StreamChat, streamChat } from "../ai/client";
import { lockAthlete, withUser } from "../db";
import { RideNotFoundError } from "../insight";
import { logger } from "../logger";
import { saveMemory } from "../memory";
import { findSentenceProblem, FUELING_MARK, isLeak, SAFE_SENTENCES, splitSentences, touchesHealth } from "../rules/chat-guard";
import { canRemember, readQuestion } from "../rules/chat-wish";
import { ASK_DOCTOR, asksAboutFood, findAvoidedFood, keepsPainQuestion, sayAvoided } from "../rules/food-question";
import { preferThisWeek } from "../rules/this-week";
import { detectRedFlag } from "../rules/red-flag";
import { CHAT_SIGNAL, loadRedFlagTerms, lockForRedFlag } from "../safety/red-flag";
import { type ChatContext, loadChatContext } from "./context";
import { type CardView, handlePain, type Proposal, proposeEvent, proposeMove, proposePause, proposeReplace, proposeResume } from "./proposals";
import { QuotaExceededError, readQuota } from "./quota";

export const MAX_MESSAGE = 1000;
const AI_TIMEOUT_MS = 50_000;
const MAX_MEMORIES_PER_ANSWER = 3;

export const chatSchema = z.object({
  message: z.string().trim().min(1, "Tulis pesanmu.").max(MAX_MESSAGE, { error: () => t("Maksimal {max} huruf.", { max: MAX_MESSAGE }) }),
  contextActivityId: z.string().regex(/^\d{1,18}$/).nullable().default(null),
  /** Pengguna menjawab "Tidak" pada pertanyaan gejala. Hanya berlaku untuk gejala yang ragu. */
  redFlagDenied: z.boolean().default(false),
});
export type ChatInput = z.infer<typeof chatSchema>;

export type ChatEvent =
  | { type: "token"; text: string }
  | { type: "card"; card: CardView }
  | { type: "memory"; content: string }
  | { type: "red_flag" }
  | { type: "red_flag_check" }
  | { type: "done"; messageId: string; health: boolean }
  | { type: "error"; code: "LIMIT" | "UNAVAILABLE" | "QUOTA"; message: string };
export type Emit = (event: ChatEvent) => void;

const toPlain = (text: string) => text.replace(/(ride)_(panjang)/gi, "$1 $2").replace(/\*\*|__|`/g, "").replace(/^\s*(?:#{1,6}|[-*•])\s+/gm, "");

/** Kalimat dikirim setelah lolos pemeriksa; yang bermasalah diganti kalimat baku, sekali per jawaban. */
function createWriter(emit: Emit, { forbiddenFoods, fueling }: Pick<ChatContext, "forbiddenFoods" | "fueling">, isKept: (sentence: string) => boolean) {
  let buffer = "";
  let written = "";
  let isLeaking = false;
  const push = (text: string) => {
    if (written === "" && text.trim() === "") return;
    written += text;
    emit({ type: "token", text });
  };
  const writeSentence = (raw: string) => {
    const text = toPlain(raw);
    isLeaking ||= isLeak(text.replaceAll(FUELING_MARK, ""));
    if (isLeaking || !isKept(text)) return;
    const problem = findSentenceProblem(text, forbiddenFoods);
    if (!problem) return push(text);
    logger.warn({ problem }, "kalimat chat diganti");
    const safe = problem === "angka_gizi" ? fueling : t(SAFE_SENTENCES[problem]);
    if (!written.includes(safe)) push(`${safe} `);
  };
  return {
    add(delta: string) {
      const { sentences, rest } = splitSentences(buffer + delta);
      buffer = rest;
      sentences.forEach(writeSentence);
    },
    flush() {
      if (buffer.trim()) writeSentence(buffer);
      buffer = "";
    },
    /** Kalimat dari mesin aturan: tidak perlu diperiksa. */
    say(text: string) { push(written && !/\s$/.test(written) ? ` ${text}` : text); },
    text: () => written.trim(),
    /** Jawaban berikutnya diperiksa dari awal. */
    restart() { isLeaking = false; },
  };
}

type Turn = Pick<ChatContext, "sessions" | "nextMonday"> & { userId: string; /** Pesan ini dan beberapa pesan pengguna sebelumnya. */ said: string[]; now: Date; emit: Emit; writer: ReturnType<typeof createWriter> };

const PROPOSALS = ["propose_move_session", "propose_replace_session", "propose_pause", "propose_resume", "propose_event", "report_pain"] as const;
type ProposalTool = (typeof PROPOSALS)[number];
const isProposal = (name: string): name is ProposalTool => (PROPOSALS as readonly string[]).includes(name);

function runProposal(name: ProposalTool, args: unknown, { userId, now, said, sessions, nextMonday }: Turn): Promise<Proposal> {
  const inThisWeek = <T extends { session_id: string }>(choice: T) => preferThisWeek(choice, said, sessions, nextMonday);
  switch (name) {
    case "propose_move_session": return proposeMove(userId, inThisWeek(toolSchemas[name].parse(args)), said, now);
    case "propose_replace_session": return proposeReplace(userId, inThisWeek(toolSchemas[name].parse(args)), now);
    case "propose_pause": return proposePause(userId, toolSchemas[name].parse(args), now);
    case "propose_resume": return proposeResume(userId, now);
    case "propose_event": return proposeEvent(userId, toolSchemas[name].parse(args), said, now);
    case "report_pain": return handlePain(userId, toolSchemas[name].parse(args), now);
  }
}

const parseArgs = (args: string): unknown => JSON.parse(args || "{}");

/** Letak nyeri dari argumen report_pain; bentuk lain ditolak nanti oleh skemanya. */
function readLocation(args: string): string {
  try {
    return toolSchemas.report_pain.shape.location.parse((parseArgs(args) as { location?: unknown }).location);
  } catch {
    return "";
  }
}

/** Ingatan dulu, lalu paling banyak satu usulan. Argumen yang tidak sah tidak pernah menjadi kartu. */
async function runTools(calls: ChatAnswer["toolCalls"], turn: Turn): Promise<{ card: CardView | null; isRefusal: boolean }> {
  const { userId, now, emit, writer } = turn;
  for (const call of calls.filter(({ name }) => name === "save_memory").slice(0, MAX_MEMORIES_PER_ANSWER)) {
    try {
      const memory = toolSchemas.save_memory.parse(parseArgs(call.args));
      if (memory.category === "cedera" && calls.some(({ name }) => name === "report_pain")) continue; // keluhannya dicatat handlePain
      if (await withUser(userId, (trx) => saveMemory(trx, userId, memory, now))) emit({ type: "memory", content: memory.content });
    } catch (error) {
      if (!(error instanceof z.ZodError || error instanceof SyntaxError)) throw error;
      logger.warn({ userId }, "ingatan dari AI tidak sah");
    }
  }
  // Keluhan nyeri didahulukan: saran dokternya tidak boleh kalah oleh usulan lain.
  const call = calls.find(({ name }) => name === "report_pain") ?? calls.find(({ name }) => isProposal(name));
  if (!call || !isProposal(call.name)) return { card: null, isRefusal: false };
  try {
    const { text, card, memory } = await runProposal(call.name, parseArgs(call.args), turn);
    writer.say(text);
    if (memory) emit({ type: "memory", content: memory });
    if (card) emit({ type: "card", card });
    return { card, isRefusal: card === null && call.name !== "report_pain" };
  } catch (error) {
    if (!(error instanceof z.ZodError || error instanceof SyntaxError)) throw error;
    logger.warn({ userId, tool: call.name }, "argumen tool tidak sah");
    writer.say(t("Aku belum menangkap sesi atau harinya. Coba sebutkan lagi, misalnya \"geser sesi Rabu ke Jumat\"."));
    return { card: null, isRefusal: true };
  }
}

/** Kuota dan pesannya dalam satu transaksi terkunci: dua pesan bersamaan tidak bisa sama-sama memakai jatah terakhir. */
const saveUserMessage = (userId: string, { message, contextActivityId }: ChatInput, now: Date) => withUser(userId, async (trx) => {
  await lockAthlete(trx);
  if ((await readQuota(trx, now)).remaining === 0) throw new QuotaExceededError();
  const ride = contextActivityId && (await trx.selectFrom("activity").select("id").where("id", "=", contextActivityId).where("is_cycling", "=", true).executeTakeFirst());
  if (contextActivityId && !ride) throw new RideNotFoundError();
  return (await trx.insertInto("chat_message").values({ user_id: userId, role: "user", content: message, context_activity_id: contextActivityId, created_at: now }).returning("id").executeTakeFirstOrThrow()).id;
});
const deleteMessage = (userId: string, id: string) => withUser(userId, (trx) => trx.deleteFrom("chat_message").where("id", "=", id).execute());

type SendOptions = { emit: Emit; now?: Date; stream?: StreamChat };

/** true = gejala, dan AI tidak dipanggil. Ditulis terpisah supaya urutannya jelas: ini selalu yang pertama. */
async function stopForRedFlag(userId: string, input: ChatInput, now: Date, emit: Emit): Promise<boolean> {
  const flag = detectRedFlag(input.message, await loadRedFlagTerms());
  if (flag === "jelas") {
    await withUser(userId, async (trx) => {
      await lockAthlete(trx);
      await trx.insertInto("chat_message").values({ user_id: userId, role: "user", content: input.message, kind: "bendera_merah", created_at: now }).execute();
      await lockForRedFlag(trx, userId, [CHAT_SIGNAL], now);
    });
    emit({ type: "red_flag" });
    return true;
  }
  if (flag === null || input.redFlagDenied) return false;
  emit({ type: "red_flag_check" });
  return true;
}

export async function sendMessage(userId: string, input: ChatInput, { emit, now = new Date(), stream = streamChat }: SendOptions): Promise<void> {
  if (await stopForRedFlag(userId, input, now, emit)) return;
  const terms = await loadRedFlagTerms();
  let questionId: string;
  try {
    questionId = await saveUserMessage(userId, input, now);
  } catch (error) {
    if (!(error instanceof QuotaExceededError)) throw error;
    return emit({ type: "error", code: "QUOTA", message: t("Pesan hari ini sudah habis. Bisa mengobrol lagi besok pukul 00.00.") });
  }
  try {
    const context = await loadChatContext(userId, { message: input.message, messageId: questionId, rideId: input.contextActivityId, now });
    // Makanan yang dipantang dijawab mesin aturan. AI tetap dipanggil supaya keluhan di pesan yang sama tidak terlewat.
    const avoided = findAvoidedFood(input.message, context.forbiddenFoods);
    const writer = createWriter(emit, context, (sentence) => avoided === null || keepsPainQuestion(input.message, sentence, avoided));
    const messages = [{ role: "system" as const, content: buildChatSystem(context.voice) }, { role: "user" as const, content: wrapData(context.data) }, ...context.history, { role: "user" as const, content: input.message }];
    const signal = AbortSignal.timeout(AI_TIMEOUT_MS);
    const ask = (tools: ReturnType<typeof buildTools>) => stream({ userId, messages, tools, signal, onText: writer.add });
    const tools = buildTools({ ...context, sessionIds: context.sessions.map(({ id }) => id), redFlagAnswered: input.redFlagDenied, question: readQuestion(input.message), canRemember: canRemember(input.message) });
    const answer = await ask(tools);
    // Tool yang tidak ditawarkan tidak dijalankan walau dipanggil AI.
    const calls = answer.toolCalls.filter(({ name }) => tools.some((tool) => tool.function.name === name));
    if (!input.redFlagDenied && calls.some((call) => call.name === "report_red_flag" || (call.name === "report_pain" && detectRedFlag(readLocation(call.args), terms) !== null))) {
      await deleteMessage(userId, questionId);
      emit({ type: "red_flag_check" });
      return;
    }
    writer.flush();
    if (avoided) writer.say(sayAvoided(avoided));
    const { card, isRefusal } = await runTools(calls, { ...context, userId, now, emit, writer, said: [...context.history.filter(({ role }) => role === "user").slice(-2).map(({ content }) => content), input.message] });
    // Hanya mencatat ingatan, tidak menjawab apa pun, atau membocorkan prompt: minta jawabannya sekali lagi, tanpa tool.
    if (!writer.text()) {
      writer.restart();
      await ask([]);
      writer.flush();
    }
    if (context.hasMedicalCondition && !card && writer.text() && asksAboutFood(input.message)) writer.say(t(ASK_DOCTOR));
    const text = writer.text();
    if (!text) throw new AiInvalidOutputError("Jawaban chat kosong");
    const health = touchesHealth(text) || calls.some(({ name }) => name === "report_pain");
    const messageId = await withUser(userId, async (trx) => {
      const { id } = await trx.insertInto("chat_message").values({ user_id: userId, role: "assistant", content: text, kind: isRefusal ? "penolakan" : "biasa", context_activity_id: input.contextActivityId, model: answer.model, health, created_at: now }).returning("id").executeTakeFirstOrThrow();
      if (card) await trx.updateTable("action_card").set({ chat_message_id: id }).where("id", "=", card.id).execute();
      return id;
    });
    emit({ type: "done", messageId, health });
  } catch (error) {
    // Pesan yang tidak terjawab kembali ke kotak tulis, jadi tidak disimpan dua kali.
    await deleteMessage(userId, questionId);
    if (!(error instanceof AiUnavailableError || error instanceof AiInvalidOutputError)) throw error;
    logger.warn({ userId, reason: error.message }, "chat tidak terjawab");
    emit(error instanceof AiLimitError ? { type: "error", code: "LIMIT", message: t("Jatah AI gratis sedang habis. Coba lagi beberapa menit lagi.") } : { type: "error", code: "UNAVAILABLE", message: t("Coach sedang tidak bisa menjawab. Coba lagi sebentar lagi.") });
  }
}
