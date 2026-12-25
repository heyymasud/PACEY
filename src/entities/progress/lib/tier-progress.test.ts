import { expect, test } from "vitest";
import { tierProgress } from "./tier-progress";

const thresholds = [1300, 5000, 12000, 22000, 36000];

test("sisa XP dan batang ke tier berikutnya", () => {
  expect(tierProgress({ tier: 1, xp: 325, thresholds })).toEqual({ remaining: 975, percent: 25 });
  expect(tierProgress({ tier: 2, xp: 3150, thresholds })).toEqual({ remaining: 1850, percent: 50 });
});

test("XP dikoreksi ke bawah ambang tier sekarang → batang kosong, bukan minus; tier tertinggi tanpa batang", () => {
  expect(tierProgress({ tier: 3, xp: 4900, thresholds })).toEqual({ remaining: 7100, percent: 0 });
  expect(tierProgress({ tier: 6, xp: 40000, thresholds })).toBeNull();
});
