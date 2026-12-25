import { expect, test } from "vitest";
import { buildChatSystem } from "./chat-prompt";
import { buildInsightSystem } from "./insight-prompt";
import { buildProgramSystem } from "./program";
import { buildReplacementSystem } from "./replacement";
import { describeStyle, LANGUAGES, TONES, type Voice } from "./voice";

const VOICES: Voice[] = LANGUAGES.flatMap((language) => TONES.map((tone) => ({ language, tone })));

test.each(Object.entries({ buildChatSystem, buildInsightSystem, buildProgramSystem, buildReplacementSystem }))("BR-CHT-06: %s hanya berbeda di kalimat gaya", (_, build) => {
  const prompts = VOICES.map((voice) => build(voice));
  expect(new Set(prompts).size).toBe(VOICES.length);
  const rules = prompts.map((prompt, i) => prompt.replace(describeStyle(VOICES[i] ?? VOICES[0]!), "GAYA"));
  expect(rules[0]).toContain("GAYA");
  expect(new Set(rules).size).toBe(1);
});
