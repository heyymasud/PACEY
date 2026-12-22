import { expect, test } from "vitest";
import { addDays, localClock, nextLocalMidnight, parseTimeOfDay } from "./index";

test("jam lokal mengikuti zona waktu pengguna, termasuk pergantian tanggal", () => {
  const now = new Date("2026-12-21T17:05:30Z");
  expect(localClock(now, "Asia/Jakarta")).toEqual({ date: "2026-12-22", minutes: 5 });
  expect(localClock(now, "Asia/Jayapura")).toEqual({ date: "2026-12-22", minutes: 125 });
  expect(localClock(new Date("2026-12-21T16:59:00Z"), "Asia/Jakarta")).toEqual({ date: "2026-12-21", minutes: 1439 });
});

test("tengah malam lokal berikutnya", () => {
  expect(nextLocalMidnight(new Date("2026-12-22T01:30:45Z"), "Asia/Jakarta").toISOString()).toBe("2026-12-22T17:00:00.000Z");
});

test("addDays melewati batas bulan & tahun", () => {
  expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
});

test("parseTimeOfDay", () => {
  expect(parseTimeOfDay("05:30:00")).toBe(330);
  expect(() => parseTimeOfDay("pagi")).toThrow(/tidak valid/);
});
