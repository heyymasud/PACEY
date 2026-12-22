import { expect, test } from "vitest";
import { evaluateScreening, SCREENING_QUESTIONS, type ScreeningAnswers } from "./screening";

const answers = (yes: string[] = []) => Object.fromEntries(SCREENING_QUESTIONS.map((q) => [q, yes.includes(q)])) as ScreeningAnswers;

test("semua tidak → aman", () => {
  expect(evaluateScreening(answers())).toEqual({ result: "aman", hasMedicalCondition: false });
});

test.each(SCREENING_QUESTIONS.map((q) => [q]))("satu ya pada %s → berisiko (BR-SAF-08)", (question) => {
  expect(evaluateScreening(answers([question])).result).toBe("berisiko");
});

test("kondisi medis hanya dari jantung/tekanan darah dan penyakit kronis/obat (BR-FUE-06)", () => {
  expect(SCREENING_QUESTIONS.filter((q) => evaluateScreening(answers([q])).hasMedicalCondition)).toEqual(["jantung_tekanan_darah", "kronis_obat"]);
});
