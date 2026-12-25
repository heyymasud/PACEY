import { expect, test } from "vitest";
import { describeEffort, describeSession, effortParts, formatDayNumber, formatHrRange, formatLongDate, formatRideWindow, formatShortDate } from "./format";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("sesi dalam satu frasa; istirahat tanpa durasi", () => {
  expect(describeSession(t, { kind: "tempo", durationMin: 60 })).toBe("Tempo 60 menit");
  expect(describeSession(t, { kind: "istirahat", durationMin: 0 })).toBe("Istirahat");
});

test("tanggal lokal tidak bergeser oleh zona waktu browser", () => {
  expect(formatLongDate(t, "2026-12-22")).toBe("Selasa, 22 Desember");
  expect(formatDayNumber(t, "2026-12-22")).toBe("Sel 22");
  expect(formatShortDate(t, "2026-12-22")).toBe("Sel, 22 Des");
});

test("jam ride dari mulai sampai selesai, juga lewat tengah malam", () => {
  expect(formatRideWindow(t, "16:00", 40)).toBe("16.00–16.40");
  expect(formatRideWindow(t, "23:30", 45)).toBe("23.30–00.15");
});

test("berat sesi dalam bahasa awam", () => {
  expect(describeEffort(t, { durationMin: 40, zoneTarget: 3, blocks: [{ minutes: 10, zone: 3 }, { minutes: 10, zone: 3 }] })).toBe("2 × 10 menit sedang");
  expect(describeEffort(t, { durationMin: 35, zoneTarget: 2, blocks: [] })).toBe("35 menit santai");
});

test("rentang HR; Zona 1 tanpa batas bawah", () => {
  expect(formatHrRange(t, { min: 141, max: 156 })).toBe("141–156");
  expect(formatHrRange(t, { min: null, max: 140 })).toBe("di bawah 141");
});

test("rasa sesi: blok inti lalu sisanya; tanpa blok satu bagian", () => {
  const blocks = [{ minutes: 10, zone: 3 }, { minutes: 8, zone: 3 }];
  expect(effortParts(t, { durationMin: 40, zoneTarget: 3, blocks })).toMatchObject([{ zoneName: "Sedang", amount: "10 + 8 menit", feel: "Napas mulai berat, masih bisa ngobrol pendek." }, { zoneName: "Santai", amount: "sisanya" }]);
  expect(effortParts(t, { durationMin: 18, zoneTarget: 3, blocks })).toHaveLength(1);
  expect(effortParts(t, { durationMin: 30, zoneTarget: 1, blocks: [] })).toMatchObject([{ zoneName: "Sangat santai", amount: "30 menit" }]);
  expect(effortParts(t, { durationMin: 30, zoneTarget: null, blocks: [] })).toEqual([]);
});
