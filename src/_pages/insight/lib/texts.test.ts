import { expect, test } from "vitest";
import { afterRideText, bpmText, chartPct, duringRideText, factsText, statusText } from "./texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

const DAY = { label: "sesuai", kind: "endurance", planMin: 60, riddenMin: 60, zonePct: 74, hard: false, zoneTarget: 2, soFar: false } as const;

test("fakta penilaian: HR tidak dinilai → tanpa persen; beberapa ride disebut", () => {
  expect(factsText(t, DAY, 1)).toBe("60 dari 60 menit · 74% di zona target");
  expect(factsText(t, { ...DAY, zonePct: null }, 2)).toBe("60 dari 60 menit · 2 ride");
});

test("persen di judul grafik hanya untuk satu ride santai yang punya grafik", () => {
  const ride = { minutes: 60, km: null, load: null, zones: null, rpe: null, kmh: null, hr: { perMinute: [120, 121], limits: [], avgBpm: 120, maxBpm: 121 } };
  expect(chartPct({ assessment: DAY, dayRides: 1, ride })).toBe(74);
  for (const other of [{ dayRides: 2 }, { assessment: { ...DAY, hard: true } }, { ride: { ...ride, hr: null } }, { assessment: null }]) expect(chartPct({ assessment: DAY, dayRides: 1, ride, ...other })).toBeNull();
});

test("rentang bpm: zona pertama tanpa batas bawah, zona teratas tanpa batas atas", () => {
  expect([{ from: null, to: 114 }, { from: 115, to: 133 }, { from: 171, to: null }].map((bpm) => bpmText(t, bpm))).toEqual(["sampai 114 bpm", "115–133 bpm", "mulai 171 bpm"]);
});

test("BR-FUE-06: kondisi medis tanpa angka", () => {
  expect(duringRideText(t, { medical: true, carbs: null, recoveryIdeas: [] }, 90)).not.toMatch(/\d/);
  expect(duringRideText(t, { medical: false, carbs: { gPerHour: 30, isMaximum: false, totalG: 45 }, recoveryIdeas: [] }, 90)).toContain("sekitar 30 g karbo per jam, total 45 g");
  expect(afterRideText(t, { medical: false, carbs: null, recoveryIdeas: ["Nasi putih"] })).toContain("nasi putih");
});

test("ride lama tidak menunggu coach", () => {
  expect(statusText(t, null)).toBeNull();
  expect(statusText(t, "pending")).toContain("masih menulis");
});
