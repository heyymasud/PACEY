import { expect, test } from "vitest";
import { afterRideText, duringRideText, factsText, statusText } from "./texts";

const DAY = { label: "sesuai", kind: "endurance", planMin: 60, riddenMin: 60, zonePct: 74, hard: false, soFar: false } as const;

test("fakta penilaian: HR tidak dinilai → tanpa persen; beberapa ride disebut", () => {
  expect(factsText(DAY, 1)).toBe("60 dari 60 menit · 74% di zona target");
  expect(factsText({ ...DAY, zonePct: null }, 2)).toBe("60 dari 60 menit · 2 ride");
});

test("BR-FUE-06: kondisi medis tanpa angka", () => {
  expect(duringRideText({ medical: true, carbs: null, recoveryIdeas: [] }, 90)).not.toMatch(/\d/);
  expect(duringRideText({ medical: false, carbs: { gPerHour: 30, isMaximum: false, totalG: 45 }, recoveryIdeas: [] }, 90)).toContain("sekitar 30 g karbo per jam, total 45 g");
  expect(afterRideText({ medical: false, carbs: null, recoveryIdeas: ["Nasi putih"] })).toContain("nasi putih");
});

test("ride lama tidak menunggu coach", () => {
  expect(statusText(null)).toBeNull();
  expect(statusText("pending")).toContain("masih menulis");
});
