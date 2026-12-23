// Gerbang model (arsitektur § 3.4): model baru tidak boleh dipakai sebelum ketiga uji ini lolos.
// Pakai: npm run ai-smoke [-- nama-model]. Tanpa nama: model ai.model.program. Datanya karangan, bukan data pengguna.
import { z } from "zod";
import { createAiClient, getModel, type JsonRequest, parseJson, REASONING_EFFORT, toAiError } from "../server/ai/client";
import { draftInsight } from "../server/ai/insight";
import { draftWeek } from "../server/ai/program";
import { loadProgramConfig } from "../server/config/program";
import { closeDb } from "../server/db";
import { logger } from "../server/logger";
import type { InsightFacts } from "../server/rules/insight";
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

/** Berangkat dan pulang kerja: jeda panjang, ride sore terlalu berat. */
const TWO_RIDES: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 63, zoneOk: false, zoneTarget: 2 },
  flags: ["lonjakan_ditoleransi"], ride: { minutes: 30, km: 10.4, load: 28, zoneMin: [2, 6, 17, 5, 0], rpe: "berat" },
  day: [{ isThis: false, part: "pagi", minutes: 30, gapMin: null, aboveZoneMin: 0 }, { isThis: true, part: "sore", minutes: 30, gapMin: 570, aboveZoneMin: 22 }], similar: { daysAgo: 6, minutes: 28, km: 9.9, load: 20 },
};

async function checkInsight(): Promise<string> {
  const draft = await draftInsight(TWO_RIDES, { userId: null, signal: AbortSignal.timeout(TIMEOUT_MS), generate });
  if (!draft) throw new Error("ulasan ditolak pemeriksa dua kali");
  return JSON.stringify(draft);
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
