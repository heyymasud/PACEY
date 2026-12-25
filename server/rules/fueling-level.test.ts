import { expect, test } from "vitest";
import { canOfferTrained, type LevelFacts } from "./fueling-level";

const UNLOCK = { ctl_min: 50, long_rides_min: 6, reoffer_days: 56 };
const READY: LevelFacts = { level: "standar", medical: false, stopped: false, ctl: 50, longRides: 6, daysSinceRefused: null };

test.each<[string, Partial<LevelFacts>, boolean]>([
  ["tepat di ambang", {}, true], ["CTL kurang", { ctl: 49.9 }, false], ["CTL belum ada", { ctl: null }, false], ["ride panjang kurang", { longRides: 5 }, false],
  ["sudah Terlatih", { level: "terlatih" }, false], ["kondisi medis (BR-FUE-06)", { medical: true }, false], ["terkunci atau dijeda", { stopped: true }, false],
  ["baru ditolak", { daysSinceRefused: 55 }, false], ["ditolak 8 minggu lalu", { daysSinceRefused: 56 }, true],
])("BR-FUE-02: %s → %s", (_, facts, expected) => expect(canOfferTrained({ ...READY, ...facts }, UNLOCK)).toBe(expected));
