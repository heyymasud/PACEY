import { expect, test } from "vitest";
import { estimateZoneLimits, hrRange } from "./hr-range";

const LIMITS = [140, 156, 163, 174, 179];

test("batas bawah = satu di atas zona sebelumnya; Zona 1 tanpa batas bawah", () => {
  expect(hrRange(2, LIMITS)).toEqual({ min: 141, max: 156 });
  expect(hrRange(1, LIMITS)).toEqual({ min: null, max: 140 });
});

test("istirahat atau zona tidak diketahui → tanpa rentang", () => {
  expect(hrRange(null, LIMITS)).toBeNull();
  expect(hrRange(2, [])).toBeNull();
});

test("BR-PRG-16: zona sementara dari usia", () => {
  expect(estimateZoneLimits(40, { max_base: 208, max_per_year: 0.7, zone_upper_pct: [60, 70, 80, 90, 100] })).toEqual([108, 126, 144, 162, 180]);
});
