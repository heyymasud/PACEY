// Aturan hari dan pertanyaan yang sama berlaku untuk pesan bahasa Inggris (BR-CHT-02, BR-CHT-06).
import { describe, expect, test } from "vitest";
import { runInLanguage } from "../i18n";
import { readDayWishes, readOrigins, readQuestion } from "./chat-wish";
import { findAvoidedFood } from "./food-question";

// Hari ini Selasa 22; sesi yang dibicarakan Rabu 23.
const WEEK = ["21", "22", "23", "24", "25", "26", "27"].map((day) => `2026-12-${day}`);
const wishes = (...said: string[]) => {
  const found = runInLanguage("en", () => readDayWishes(said, WEEK, "2026-12-23", "2026-12-22"));
  const days = (dates: string[]) => [...new Set(dates.map((date) => date.slice(8)))].sort();
  return { asked: days(found.asked), busy: days(found.busy) };
};

test.each([
  ["Move Wednesday's session to Friday", ["25"], []], ["Can you move tomorrow's ride to Saturday?", ["26"], []], ["I'm working late tomorrow, move my session to Thursday please", ["24"], ["23"]],
  ["I'm working late tomorrow, move my session", [], ["23"]], ["I can't ride on Friday", [], ["25"]], ["I can’t make it tomorrow", [], ["23"]], ["Friday works", ["25"], []], ["Not Friday", [], []],
  ["Don't move it to Friday", [], []], ["Friday doesn't work for me, move it to Saturday", ["26"], ["25"]], ["Swap it with Sunday", ["27"], []], ["Move it to December 26th", ["26"], []], ["Actually Saturday", ["26"], []], ["Friday", ["25"], []],
  ["I'm busy on Thursday and Friday", [], ["24", "25"]],
])("hari tujuan dan halangan: %s", (text, asked, busy) => expect(wishes(text)).toEqual({ asked, busy }));

test("sesi asal", () => {
  const origins = (text: string) => runInLanguage("en", () => readOrigins(text, WEEK, "2026-12-22"));
  expect(["Move Wednesday's session to Friday", "Please move my session on Wednesday to Friday", "Swap the Wednesday ride with Friday", "Move my session to Friday"].map(origins)).toEqual([["2026-12-23"], ["2026-12-23"], ["2026-12-23"], []]);
});

describe("pertanyaan", () => {
  const read = (text: string) => runInLanguage("en", () => readQuestion(text));
  test.each(["Why are my sessions always easy?", "How hard should today's session be?", "What's my Saturday session?", "Why is tomorrow a rest day?", "When is my long ride?"])("murni: %s", (text) => expect(read(text)).toBe("murni"));
  test.each(["Move my session to Friday", "I'm tired, make it easier", "Can I get a shorter session?", "I only have 30 minutes", "Please pause my program", "I'm sick"])("bukan: %s", (text) => expect(read(text)).toBeNull());
});

test("makanan yang dipantang", () => {
  const avoid = ["peanuts", "milk"];
  expect(["Can I eat peanuts before a ride?", "Is milk ok after riding?", "I'm allergic to peanuts, what should I eat?", "Move my session, no milk today"].map((text) => findAvoidedFood(text, avoid))).toEqual(["peanuts", "milk", null, null]);
});

test("pesan panjang tidak membekukan server", () => {
  const started = performance.now();
  for (const text of ["to friday ".repeat(100), "can't ".repeat(200), "a".repeat(1000), "not on the ".repeat(90)]) { wishes(text); runInLanguage("en", () => readQuestion(text)); }
  expect(performance.now() - started).toBeLessThan(1000);
});
