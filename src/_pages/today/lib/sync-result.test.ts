import { expect, test } from "vitest";
import type { Ride } from "@/entities/training-day";
import { readSyncResult } from "./sync-result";

const ride = (id: string): Ride => ({ id, date: "2026-12-26", startTime: "05:40", minutes: 60, km: null, kmh: null, load: null, kind: null, label: null, hr: null, hrNote: null });
const before = { lastSyncAt: "2026-12-26T03:00:00Z", rides: [ride("1")] };

test("hasil sinkron dibaca dari datanya", () => {
  expect(readSyncResult(before, before)).toBeNull();
  expect(readSyncResult(before, { ...before, lastSyncAt: "2026-12-26T04:00:00Z" })).toBe("terbaru");
  expect(readSyncResult(before, { ...before, rides: [ride("2"), ride("1")] })).toBe("ride");
});
