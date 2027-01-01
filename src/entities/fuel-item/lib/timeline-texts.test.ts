import { expect, test } from "vitest";
import { createT } from "@/shared/i18n";
import { drinkNote, drinkSip, preRideText, routeStops, waterSip } from "./timeline-texts";

const t = createT("id");

const drink = { sipEveryMin: [15, 20] as [number, number], mlPerHour: [400, 800] as [number, number], hot: false };

test("catatan minum: biasa, panas, dan kondisi medis tanpa ml", () => {
  expect(drinkNote(t, { carbs: null, medical: false, drink })).toBe("Tambah kalau haus, jangan dipaksa. Total minum kira-kira 400–800 ml per jam.");
  expect(drinkNote(t, { carbs: null, medical: false, drink: { ...drink, hot: true } })).toContain("dekati batas atas, dan pakai minuman elektrolit");
  const medical = drinkNote(t, { carbs: null, medical: true, drink: { ...drink, mlPerHour: null, hot: true } });
  expect(medical).toContain("ikuti dokter");
  expect(medical).not.toMatch(/ml|lebih sering/);
});

test("jadwal minum menyebut menit dan takaran untuk minuman berkarbo dan air putih", () => {
  const pocari = { itemId: "1", name: "Pocari", portionDesc: "1 botol", portions: 2.5, minutesPerPortion: 60, sipsPerPortion: 4 };
  expect(drinkSip(t, pocari)).toEqual({ every: "Tiap 15 menit", what: "Pocari, ¼ botol" });
  expect(drinkSip(t, { ...pocari, minutesPerPortion: 240, sipsPerPortion: 8 })).toEqual({ every: "Tiap 30 menit", what: "Pocari, ⅛ botol" });
  const carbs = { gPerHour: 60, isMaximum: true, totalG: 60, plannedG: 60, drink: pocari, stops: [], carry: [], usesDefaults: false, trained: null };
  expect(waterSip(t, { carbs, medical: false, drink })).toEqual({ every: "Tiap 30 menit", what: "Air putih, 2–3 teguk" });
  expect(waterSip(t, { carbs: null, medical: false, drink })).toEqual({ every: "Tiap 15–20 menit", what: "Air putih, beberapa teguk" });
});

test("makan sebelum ride; tanpa contoh bila tidak ada yang cocok", () => {
  expect(preRideText(t, { kind: "camilan", ideas: ["Pisang ambon", "Roti putih", "Biskuit marie"] })).toBe("Camilan ringan 30–60 menit sebelum berangkat, misalnya pisang ambon, roti putih atau biskuit marie.");
  expect(preRideText(t, { kind: "makan", ideas: [] })).toBe("Makan seperti biasa 2–3 jam sebelum berangkat.");
});

test("water station dan berhenti makan satu urutan menurut km", () => {
  const stop = (km: number | null) => ({ minute: 1, km, itemId: "1", name: "Pisang", portionDesc: "1 buah", portions: 1 });
  expect(routeStops([stop(8), stop(30)], [25, 60]).map(({ km, stop: food }) => [km, food !== null])).toEqual([[8, true], [25, false], [30, true], [60, false]]);
  expect(routeStops([stop(25)], [25]).map(({ stop: food }) => food === null)).toEqual([true, false]); // isi air dulu, lalu makan
});
