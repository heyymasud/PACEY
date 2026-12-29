import { expect, test } from "vitest";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { AiInvalidOutputError, AiUnavailableError, type GenerateJson } from "./client";
import { DEFAULT_VOICE } from "./voice";
import { draftInsight } from "./insight";
import type { InsightDraft } from "./insight-check";

const FACTS: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], recording: null, rpe: "pas" },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }], similar: { daysAgo: 7, minutes: 52, km: 18, load: 40 },
};
const GOOD: InsightDraft = {
  label: "sebagian", assessment: "Waktunya penuh 60 menit, tetapi 25 menit di antaranya di atas zona santai.", good: "Kamu konsisten menempuh 21,3 km.",
  improve: "Turunkan gigi lebih awal sebelum tanjakan.",
};

const prompts: string[] = [];
const reply = (...answers: (InsightDraft | Error)[]): GenerateJson => async ({ user, schema }) => {
  prompts.push(user);
  const answer = answers.shift();
  if (answer instanceof Error || !answer) throw answer ?? new Error("habis");
  return schema.parse(answer);
};
const run = (generate: GenerateJson) => draftInsight(FACTS, { userId: null, voice: DEFAULT_VOICE, signal: AbortSignal.timeout(1000), generate });

test("ulang 1× dengan alasan, lalu menyerah; AI mati diteruskan", async () => {
  prompts.length = 0;
  expect(await run(reply({ ...GOOD, label: "sesuai" }, GOOD))).toEqual(GOOD);
  expect(prompts[1]).toContain("label harus sebagian");
  expect((await run(reply({ ...GOOD, good: "Kamu gowes 21.3 km." })))?.good).toBe("Kamu gowes 21,3 km.");
  expect(await run(reply(new AiInvalidOutputError("bukan JSON"), { ...GOOD, label: "sesuai" }))).toBeNull();
  await expect(run(reply(new AiUnavailableError("mati")))).rejects.toThrow("mati");
});

test("bagian yang lolos tidak ikut dibuang: sisanya kalimat mesin aturan, juga saat jatah AI habis di percobaan kedua", async () => {
  const bad = { ...GOOD, good: "Kamu gowes 99 menit." };
  const patched = { ...GOOD, good: templateInsight(FACTS).good };
  expect(await run(reply(bad, bad))).toEqual(patched);
  expect(await run(reply(bad, new AiUnavailableError("limit")))).toEqual(patched);
  expect(await run(reply(bad, GOOD))).toEqual(GOOD);
});
