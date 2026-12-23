import { expect, test } from "vitest";
import { describeMove, describeSession, drinkText, preRideText } from "./texts";

const drink = { sipEveryMin: [15, 20] as [number, number], mlPerHour: [400, 800] as [number, number], hot: false };

test("kalimat minum: biasa, panas, dan kondisi medis tanpa ml", () => {
  expect(drinkText({ carbs: null, medical: false, drink })).toBe("Minum beberapa teguk tiap 15–20 menit, kira-kira 400–800 ml per jam. Ikuti rasa haus, jangan dipaksa.");
  expect(drinkText({ carbs: null, medical: false, drink: { ...drink, hot: true } })).toContain("dekati batas atas, dan pakai minuman elektrolit");
  const medical = drinkText({ carbs: null, medical: true, drink: { ...drink, mlPerHour: null, hot: true } });
  expect(medical).toContain("ikuti dokter");
  expect(medical).not.toMatch(/ml|lebih sering/);
});

test("makan sebelum ride; tanpa contoh bila tidak ada yang cocok", () => {
  expect(preRideText({ kind: "camilan", ideas: ["Pisang ambon", "Roti putih", "Biskuit marie"] })).toBe("Camilan ringan 30–60 menit sebelum berangkat, misalnya pisang ambon, roti putih atau biskuit marie.");
  expect(preRideText({ kind: "makan", ideas: [] })).toBe("Makan seperti biasa 2–3 jam sebelum berangkat.");
});

test("sesi dan hari tujuan", () => {
  expect(describeSession({ kind: "tempo", durationMin: 60 })).toBe("Tempo 60 menit");
  expect(describeSession({ kind: "istirahat", durationMin: 0 })).toBe("Istirahat");
  expect(describeMove({ date: "2026-12-24", swapKind: "endurance" })).toEqual({ label: "Kamis, 24 Desember", help: "Bertukar dengan Endurance santai" });
});
