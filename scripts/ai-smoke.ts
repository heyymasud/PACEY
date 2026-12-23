// Gerbang model (arsitektur § 3.4): model baru tidak boleh dipakai sebelum ketiga uji ini lolos.
// Pakai: npm run ai-smoke [-- nama-model]. Tanpa nama: model ai.model.program. Datanya karangan, bukan data pengguna.
import { z } from "zod";
import { createAiClient, getModel, type JsonRequest, parseJson, REASONING_EFFORT, toAiError } from "../server/ai/client";
import { draftWeek } from "../server/ai/program";
import { loadProgramConfig } from "../server/config/program";
import { closeDb } from "../server/db";
import { logger } from "../server/logger";
import { buildConstraints } from "../server/rules/program";

const TIMEOUT_MS = 60_000;
const client = createAiClient();
const model = process.argv[2] ?? (await getModel("program"));

async function generate<T>({ task, system, user, schema, signal }: JsonRequest<T>): Promise<T> {
  const completion = await client.chat.completions.create({
    model, messages: [{ role: "system", content: system }, { role: "user", content: user }],
    reasoning_effort: REASONING_EFFORT,
    response_format: { type: "json_schema", json_schema: { name: task, strict: true, schema: z.toJSONSchema(schema) } },
  }, { signal }).catch((error: unknown) => { throw toAiError(error); });
  logger.info({ task, answeredBy: completion.model, usage: completion.usage }, "jawaban model");
  return parseJson(completion.choices[0]?.message.content ?? "", schema);
}

async function checkProgram(): Promise<string> {
  const day = (maxMinutes: number) => ({ available: maxMinutes > 0, maxMinutes });
  const constraints = buildConstraints({
    firstWeekday: 0, historyWeeksAtStart: 10, schedule: [0, 60, 0, 60, 0, 120, 60].map(day), longRideWeekday: 5, ctl: 28, previousWeekLoad: 180, longestRecentRideMin: 100,
    pastWeeks: [1, 2].map((weekInCycle) => ({ phase: "fondasi", cycleNo: 1, weekInCycle })),
    previousDayHard: false, done: { hardSessions: 0, load: 0 }, goals: ["bugar"], locked: false, paused: false, resume: null, config: await loadProgramConfig(),
  });
  const facts = { goals: ["bugar" as const], recentWeeks: [{ rides: 3, minutes: 180, load: 150 }], lastWeek: { plannedSessions: 4, plannedMin: 240, rides: 3, minutes: 180 } };
  const draft = await draftWeek(facts, constraints, { userId: null, signal: AbortSignal.timeout(TIMEOUT_MS), generate });
  if (!draft) throw new Error("dua draf melanggar aturan");
  return JSON.stringify(draft);
}

const section = z.string().trim().min(1);
const insightSchema = z.object({ assessment: section, good: section, improve: section, data: section, fueling: section, programImpact: section });

async function checkInsight(): Promise<string> {
  const result = await generate({
    task: "insight", userId: null, schema: insightSchema, signal: AbortSignal.timeout(TIMEOUT_MS),
    system: "Kamu pelatih sepeda untuk pemula. Tulis insight pasca-ride dalam Bahasa Indonesia santai, hanya dari fakta. Jawab JSON dengan kunci assessment, good, improve (tepat satu saran), data, fueling, programImpact; semuanya string.",
    user: JSON.stringify({ label: "sebagian", rencana_menit: 60, bergerak_menit: 55, menit_per_zona: [8, 35, 12, 0, 0], fueling: "minum sedikit-sedikit tiap 15 menit" }),
  });
  return JSON.stringify(result);
}

async function checkToolCall(): Promise<string> {
  const completion = await client.chat.completions.create({
    model,
    messages: [{ role: "system", content: "Kamu coach sepeda. Pakai tool untuk mengusulkan perubahan jadwal. Hari ini 2026-12-22. Sesi: id 12, endurance, 2026-12-23." }, { role: "user", content: "Besok aku lembur, tolong geser sesinya ke Kamis ya" }],
    tools: [{ type: "function", function: { name: "propose_move_session", description: "Usulkan geser sesi ke tanggal lain", parameters: { type: "object", properties: { session_id: { type: "integer" }, new_date: { type: "string", description: "YYYY-MM-DD" } }, required: ["session_id", "new_date"], additionalProperties: false } } }],
  }, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const call = completion.choices[0]?.message.tool_calls?.[0];
  if (call?.type !== "function") throw new Error("model tidak memanggil tool");
  const args = z.object({ session_id: z.literal(12), new_date: z.literal("2026-12-24") }).parse(JSON.parse(call.function.arguments));
  return `${call.function.name} ${JSON.stringify(args)}`;
}

const checks = { "program JSON": checkProgram, "insight JSON": checkInsight, "tool call chat": checkToolCall };
const results = await Promise.all(Object.entries(checks).map(async ([name, check]) => {
  try {
    logger.info({ model, hasil: await check() }, `LOLOS: ${name}`);
    return true;
  } catch (err) {
    logger.error({ model, err }, `GAGAL: ${name}`);
    return false;
  }
}));
await closeDb();
process.exitCode = results.every(Boolean) ? 0 : 1;
