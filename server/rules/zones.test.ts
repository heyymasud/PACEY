import { expect, test } from "vitest";
import { type HrPeak, proposeZones } from "./zones";

const CURRENT = { maxHr: 180, zones: [126, 144, 162, 171, 180] };
const peak = (maxBpm: number | null, other: Partial<HrPeak> = {}): HrPeak => ({ maxBpm, quality: "ok", isUnreliable: false, ...other });

test("FR-DAT-06: lebih dari 3 bpm di atas pengaturan → semua batas naik sebanding", () => {
  expect(proposeZones(peak(183), CURRENT, 3)).toBeNull();
  expect(proposeZones(peak(184), CURRENT, 3)).toEqual({ maxHr: 184, zones: [129, 147, 166, 175, 184] });
});

test("HR rusak, tanpa HR, atau MTB dengan sensor pergelangan tidak mengusulkan apa pun", () => {
  expect(proposeZones(peak(200, { quality: "rusak" }), CURRENT, 3)).toBeNull();
  expect(proposeZones(peak(null, { quality: "tidak_ada" }), CURRENT, 3)).toBeNull();
  expect(proposeZones(peak(200, { isUnreliable: true }), CURRENT, 3)).toBeNull();
});
