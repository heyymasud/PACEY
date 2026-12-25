// Klien LLM: SDK openai → 9Router (arsitektur § 3.4). Pindah penyedia saat limit dikerjakan combo di 9Router.
import OpenAI from "openai";
import { z } from "zod";
import { getConfig } from "../config";
import { withUser } from "../db";
import { logger } from "../logger";

export type AiTask = "program" | "insight" | "chat" | "summary";
export type JsonRequest<T> = {
  task: AiTask;
  /** null = tanpa pengguna (scripts/ai-smoke.ts): tidak dicatat di ai_call. */
  userId: string | null;
  system: string;
  user: string;
  schema: z.ZodType<T>;
  signal: AbortSignal;
};
export type GenerateJson = <T>(request: JsonRequest<T>) => Promise<T>;

/** AI tidak bisa dipakai (belum dikonfigurasi, mati, limit, terlalu lama): langsung ke cadangan. */
export class AiUnavailableError extends Error {}
/** Jatah penyedia gratis habis: pengguna diberi tahu untuk mencoba lagi nanti. */
export class AiLimitError extends AiUnavailableError {}
/** AI menjawab, tetapi bukan JSON sesuai skema: layak diulang sekali. */
export class AiInvalidOutputError extends Error {}

/** Nilai seed 005 sebelum model dipilih dan lolos ai-smoke. */
const UNSET_MODEL = "ISI_SAAT_SETUP";

/** Penalaran panjang menghabiskan jatah token model gratis sebelum JSON selesai, dan melewati anggaran waktu onboarding. */
export const REASONING_EFFORT = "low";

export function createAiClient(): OpenAI {
  const { AI_ROUTER_URL: baseURL, AI_ROUTER_API_KEY: apiKey } = process.env;
  if (!baseURL || !apiKey) throw new AiUnavailableError("AI_ROUTER_URL atau AI_ROUTER_API_KEY belum diisi");
  // 9Router bisa memampatkan atau menambah isi prompt; dimatikan agar model menerima persis yang ditulis di sini.
  return new OpenAI({ baseURL, apiKey, maxRetries: 0, defaultHeaders: { "X-9Router-Token-Saver": "off" } });
}

const LIMIT = /\b429\b|rate.?limit|quota/i;

/** Penyedia yang memeriksa JSON sendiri (Groq) menolak jawabannya dengan 400: sama dengan JSON rusak, layak diulang. */
export function toAiError(error: unknown): AiUnavailableError | AiInvalidOutputError {
  if (LIMIT.test(error instanceof Error ? error.message : "")) return new AiLimitError("Limit penyedia AI tercapai", { cause: error });
  const message = error instanceof Error ? error.message : "AI gagal";
  return message.includes("json_validate_failed") ? new AiInvalidOutputError("Jawaban bukan JSON sesuai skema") : new AiUnavailableError(message, { cause: error });
}

export async function getModel(task: AiTask): Promise<string> {
  const model = await getConfig(`ai.model.${task}`);
  if (typeof model !== "string" || model === UNSET_MODEL) throw new AiUnavailableError(`ai.model.${task} belum diisi`);
  return model;
}

/** Model tanpa mode JSON sering membungkus jawabannya dengan pagar kode. */
export function parseJson<T>(content: string, schema: z.ZodType<T>): T {
  const text = content.trim().replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  try {
    return schema.parse(JSON.parse(text));
  } catch (error) {
    throw new AiInvalidOutputError(error instanceof z.ZodError ? z.prettifyError(error) : "Jawaban bukan JSON");
  }
}

type CallLog = { model: string; startedAt: number; status: "ok" | "invalid" | "error"; usage?: OpenAI.CompletionUsage };

async function recordCall({ task, userId }: { task: AiTask; userId: string | null }, { model, startedAt, status, usage }: CallLog): Promise<void> {
  const latencyMs = Date.now() - startedAt;
  logger.info({ task, model, status, latencyMs, usage }, "panggilan AI");
  if (!userId) return;
  // Pencatatan gagal tidak boleh membuang jawaban AI atau menggagalkan cadangan.
  await withUser(userId, (trx) => trx.insertInto("ai_call").values({
    user_id: userId, task, model, status, latency_ms: latencyMs, input_tokens: usage?.prompt_tokens ?? null, output_tokens: usage?.completion_tokens ?? null,
  }).execute()).catch((err: unknown) => logger.error({ err, task }, "ai_call tidak tercatat"));
}

export const generateJson: GenerateJson = async ({ task, userId, system, user, schema, signal }) => {
  const client = createAiClient();
  const model = await getModel(task);
  const startedAt = Date.now();
  const completion = await client.chat.completions.create({
    model,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    reasoning_effort: REASONING_EFFORT,
    response_format: { type: "json_schema", json_schema: { name: task, strict: true, schema: z.toJSONSchema(schema) } },
  }, { signal }).catch(async (error: unknown) => {
    const failure = toAiError(error);
    await recordCall({ task, userId }, { model, startedAt, status: failure instanceof AiInvalidOutputError ? "invalid" : "error" });
    throw failure;
  });
  // Tipe SDK tidak dijamin router: balasan 200 bisa kosong. Dianggap JSON rusak, bukan galat yang melewati cadangan.
  const answered = { model: completion?.model || model, startedAt, usage: completion?.usage };
  try {
    const result = parseJson(completion?.choices?.[0]?.message?.content ?? "", schema);
    await recordCall({ task, userId }, { ...answered, status: "ok" });
    return result;
  } catch (error) {
    if (error instanceof AiInvalidOutputError) await recordCall({ task, userId }, { ...answered, status: "invalid" });
    throw error;
  }
};

export type ChatRequest = { userId: string | null; messages: OpenAI.ChatCompletionMessageParam[]; tools: OpenAI.ChatCompletionFunctionTool[]; signal: AbortSignal; onText: (delta: string) => void };
export type ChatAnswer = { model: string; toolCalls: { name: string; args: string }[] };
export type StreamChat = (request: ChatRequest) => Promise<ChatAnswer>;

/** Jawaban chat mengalir. Tool call dikumpulkan sampai utuh; argumennya diperiksa pemanggil. */
export const streamChat: StreamChat = async ({ userId, messages, tools, signal, onText }) => {
  const client = createAiClient();
  const requested = await getModel("chat");
  const log = { task: "chat" as const, userId };
  const startedAt = Date.now();
  let model = requested;
  let usage: OpenAI.CompletionUsage | undefined;
  const calls = new Map<number, { name: string; args: string }>();
  try {
    const stream = await client.chat.completions.create({
      model: requested, messages, ...(tools.length > 0 && { tools }), reasoning_effort: REASONING_EFFORT, stream: true, stream_options: { include_usage: true },
    }, { signal });
    for await (const chunk of stream) {
      model = chunk.model || model;
      usage = chunk.usage ?? usage;
      const delta = chunk.choices?.[0]?.delta;
      if (delta?.content) onText(delta.content);
      for (const part of delta?.tool_calls ?? []) {
        const call = calls.get(part.index ?? 0) ?? { name: "", args: "" };
        call.name ||= part.function?.name ?? "";
        call.args += part.function?.arguments ?? "";
        calls.set(part.index ?? 0, call);
      }
    }
  } catch (error) {
    await recordCall(log, { model, startedAt, status: "error", usage });
    throw toAiError(error);
  }
  await recordCall(log, { model, startedAt, status: "ok", usage });
  return { model, toolCalls: [...calls.values()] };
};
