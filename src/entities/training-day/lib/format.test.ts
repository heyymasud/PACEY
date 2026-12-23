import { expect, test } from "vitest";
import { describeSession, formatBlocks, formatHrRange, formatLongDate, formatShortDate } from "./format";

test("sesi dalam satu frasa; istirahat tanpa durasi", () => {
  expect(describeSession({ kind: "tempo", durationMin: 60 })).toBe("Tempo 60 menit");
  expect(describeSession({ kind: "istirahat", durationMin: 0 })).toBe("Istirahat");
});

test("tanggal lokal tidak bergeser oleh zona waktu browser", () => {
  expect(formatLongDate("2026-12-22")).toBe("Selasa, 22 Desember");
  expect(formatShortDate("2026-12-22")).toBe("Sel, 22 Des");
});

test("rentang HR; Zona 1 tanpa batas bawah", () => {
  expect(formatHrRange({ min: 141, max: 156 })).toBe("141–156");
  expect(formatHrRange({ min: null, max: 140 })).toBe("di bawah 141");
});

test("blok inti sesi berat", () => {
  expect(formatBlocks([{ minutes: 10, zone: 3 }, { minutes: 10, zone: 3 }])).toBe("2 × 10 menit di Zona 3");
  expect(formatBlocks([{ minutes: 10, zone: 3 }, { minutes: 8, zone: 3 }])).toBe("10 + 8 menit di Zona 3");
  expect(formatBlocks([])).toBeNull();
});
