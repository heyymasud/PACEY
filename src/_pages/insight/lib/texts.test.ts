import { expect, test } from "vitest";
import { afterRideText, bpmText, duringRideText } from "./texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("rentang bpm: zona pertama tanpa batas bawah, zona teratas tanpa batas atas", () => {
  expect([{ from: null, to: 114 }, { from: 115, to: 133 }, { from: 171, to: null }].map((bpm) => bpmText(t, bpm))).toEqual(["sampai 114 bpm", "115–133 bpm", "mulai 171 bpm"]);
});

test("BR-FUE-06: kondisi medis tanpa angka", () => {
  expect(duringRideText(t, { medical: true, carbs: null, recoveryIdeas: [] }, 90)).not.toMatch(/\d/);
  expect(duringRideText(t, { medical: false, carbs: { gPerHour: 30, isMaximum: false, totalG: 45 }, recoveryIdeas: [] }, 90)).toContain("sekitar 30 g karbo per jam, total 45 g");
  expect(afterRideText(t, { medical: false, carbs: null, recoveryIdeas: ["Nasi putih"] })).toContain("nasi putih");
});
