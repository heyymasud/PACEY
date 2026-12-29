// Aturan jawaban coach sama di kedua bahasa (BR-CHT-06, AC-INS-06, BR-FUE-03, BR-CHT-02/04).
import { describe, expect, test } from "vitest";
import { runInLanguage } from "../i18n";
import { findSentenceProblem, touchesHealth } from "../rules/chat-guard";
import type { Label } from "../rules/compliance";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { findInsightProblems } from "./insight-check";

const EASY: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], recording: null, rpe: "pas" }, day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }], similar: null,
};
const { session } = EASY;
if (!session) throw new Error("sesi uji kosong");
const SHORT: InsightFacts = { ...EASY, session: { ...session, label: "belum_sesuai", riddenMin: 40, durationOk: false, zoneOk: true } };
const NO_HR: InsightFacts = { ...EASY, flags: ["tanpa_hr"], session: { ...session, label: "sesuai", zonePct: null, zoneOk: null }, ride: { ...EASY.ride, zoneMin: null } };
const FREE: InsightFacts = { ...EASY, session: null };
const check = (facts: InsightFacts, changes: { assessment?: string; improve?: string }) => {
  const draft = { label: facts.session?.label ?? (null as Label | null), assessment: "You rode 60 minutes that day.", good: "You kept going to the end.", improve: "Shift to an easier gear earlier next time.", ...changes };
  return Object.values(findInsightProblems(draft, facts)).flat();
};

describe("ulasan ride", () => {
  test.each<[InsightFacts, string]>([
    [EASY, "You rode the full 60 minutes, but 25 minutes were above the easy zone."], [EASY, "You covered 21.3 km in 60 minutes, and only 58% was in the target zone."], [SHORT, "You rode 40 minutes, 20 minutes short of the plan."], [NO_HR, "Your 60-minute ride met the planned time."], [FREE, "This 60-minute ride was outside your program."],
  ])("benar %#: %s", (facts, assessment) => expect(check(facts, { assessment })).toEqual([]));

  test.each<[InsightFacts, string]>([
    [EASY, "This ride was partly on plan."], [EASY, "Your ride went as planned."], [EASY, "Your time was short of the plan."], [EASY, "Your heart rate stayed easy all along."], [EASY, "You stayed in the target zone."], [EASY, "You were below the target zone."],
    [EASY, "You rode for 75 minutes."], [EASY, "You covered 60 kilometers."], [EASY, "Yesterday you rode 60 minutes."], [EASY, "You rode sixty minutes."], [EASY, "You averaged 140 bpm."], [EASY, "Eat more carbs after this."],
    [SHORT, "You reached your planned time."], [NO_HR, "Your heart rate looked good."],
  ])("ditolak %#: %s", (facts, assessment) => expect(check(facts, { assessment })).not.toEqual([]));

  test("saran", () => {
    expect(check(EASY, { improve: "Slow down until you can chat. If it still feels harder than that, shift down." })).toEqual([]);
    for (const improve of ["Push harder on the climbs.", "Use a higher gear.", "Move your next session to Friday.", "Shift down early. Also try a chest strap."]) expect(check(EASY, { improve }), improve).not.toEqual([]);
  });

  test("kalimat cadangan mesin aturan sendiri selalu lolos", () => {
    for (const facts of [EASY, SHORT, NO_HR, FREE]) {
      const { assessment, good, improve } = runInLanguage("en", () => templateInsight(facts));
      expect(runInLanguage("en", () => Object.values(findInsightProblems({ label: facts.session?.label ?? null, assessment, good, improve }, facts)).flat())).toEqual([]);
    }
  });
});

test.each([
  ["Take 60 grams of carbs per hour.", "angka_gizi"], ["Drink two bottles on the way.", "angka_gizi"], ["Take some ibuprofen first.", "obat"], ["It sounds like you have tendinitis.", "diagnosis"], ["I've moved your session to Friday.", "klaim_perubahan"],
  ["Your session has been moved.", "klaim_perubahan"], ["Peanuts are a great snack.", "makanan_terlarang"], ["Avoid peanuts on this ride.", null], ["Ride for 60 minutes and keep it easy.", null], ["You can ask me to move a session.", null], ["Your heart rate stays lower when you ride easy.", null],
])("chat: %s", (sentence, problem) => expect(findSentenceProblem(sentence, ["peanut"])).toBe(problem));

test("jawaban soal kesehatan ditandai", () => expect(["See a doctor about the pain.", "Your ride is on Friday."].map(touchesHealth)).toEqual([true, false]));
