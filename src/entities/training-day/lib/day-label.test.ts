import { expect, test } from "vitest";
import { clockOf, dayLabel } from "./day-label";

test("nama hari: hari ini, kemarin (juga lewat pergantian tahun), tanggal, dan tahun lain", () => {
  const now = new Date(2027, 0, 1, 8, 0);
  expect(dayLabel("2027-01-01", now)).toBe("Hari ini");
  expect(dayLabel("2026-12-31", now)).toBe("Kemarin");
  expect(dayLabel("2026-12-22", now)).toBe("Selasa, 22 Desember 2026");
  expect(dayLabel("2026-12-22", new Date(2026, 11, 24))).toBe("Selasa, 22 Desember");
});

test("jam ditulis dengan titik", () => expect(clockOf(new Date(2026, 11, 24, 7, 5).toISOString())).toBe("07.05"));
