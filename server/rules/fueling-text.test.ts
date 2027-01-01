import { expect, test } from "vitest";
import type { FuelPlan } from "./fueling";
import { describeFueling } from "./fueling-text";

const drink: FuelPlan["drink"] = { sipEveryMin: [15, 20], mlPerHour: [400, 800], hot: false };
const text = (plan: Partial<FuelPlan>) => describeFueling({ session: "Endurance santai 75 menit", day: "Jumat", plan: { carbs: null, medical: false, drink, ...plan } });

test("BR-FUE-06: kondisi medis → tanpa angka jumlah, dirujuk ke dokter", () => {
  expect(text({ medical: true })).toBe("Untuk Endurance santai 75 menit hari Jumat, minum sedikit-sedikit secara rutin; soal jumlah makan dan minum, ikuti saran doktermu.");
});

test("BR-FUE-03: angka karbo dan porsi persis dari rencana", () => {
  expect(text({})).toContain("cukup minum beberapa teguk tiap 15–20 menit.");
  const carbs = { gPerHour: 30, isMaximum: false, totalG: 38, plannedG: 38, drink: null, stops: [], usesDefaults: false, trained: null, carry: [{ itemId: "1", name: "Pisang ambon", portionDesc: "1 buah", portions: 0.5, alternatives: [] }] };
  expect(text({ carbs })).toContain("sekitar 30 gram karbo per jam");
  expect(text({ carbs })).toContain("Bawa: air putih, Pisang ambon 0,5 porsi (1 porsi = 1 buah).");
  const drinkPlan = { itemId: "2", name: "Pocari", portionDesc: "1 botol", portions: 1.5, minutesPerPortion: 60, sipsPerPortion: 4 };
  expect(text({ carbs: { ...carbs, drink: drinkPlan } })).toContain("Pocari: 1 botol dibagi 4 kali minum, tiap 15 menit. Air putih: 2–3 teguk tiap 30 menit, tambah kalau haus.");
  expect(describeFueling(null)).toContain("halaman Sesi");
});
