import { expect, test } from "vitest";
import { describeMove, drinkText, preRideText } from "./texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

const drink = { sipEveryMin: [15, 20] as [number, number], mlPerHour: [400, 800] as [number, number], hot: false };

test("kalimat minum: biasa, panas, dan kondisi medis tanpa ml", () => {
  expect(drinkText(t, { carbs: null, medical: false, drink })).toBe("Minum beberapa teguk tiap 15–20 menit, kira-kira 400–800 ml per jam. Ikuti rasa haus, jangan dipaksa.");
  expect(drinkText(t, { carbs: null, medical: false, drink: { ...drink, hot: true } })).toContain("dekati batas atas, dan pakai minuman elektrolit");
  const medical = drinkText(t, { carbs: null, medical: true, drink: { ...drink, mlPerHour: null, hot: true } });
  expect(medical).toContain("ikuti dokter");
  expect(medical).not.toMatch(/ml|lebih sering/);
});

test("makan sebelum ride; tanpa contoh bila tidak ada yang cocok", () => {
  expect(preRideText(t, { kind: "camilan", ideas: ["Pisang ambon", "Roti putih", "Biskuit marie"] })).toBe("Camilan ringan 30–60 menit sebelum berangkat, misalnya pisang ambon, roti putih atau biskuit marie.");
  expect(preRideText(t, { kind: "makan", ideas: [] })).toBe("Makan seperti biasa 2–3 jam sebelum berangkat.");
});

test("hari tujuan", () => {
  expect(describeMove(t, { date: "2026-12-24", swapKind: "endurance" })).toEqual({ label: "Kamis, 24 Desember", help: "Bertukar dengan Endurance santai" });
});
