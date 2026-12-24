import { expect, test } from "vitest";
import { dialArcs } from "./dial";

test("blok inti di antara sisa menit yang dibagi rata, tepat satu putaran", () => {
  const arcs = dialArcs({ durationMin: 40, zoneTarget: 3, blocks: [{ minutes: 11, zone: 3 }, { minutes: 11, zone: 3 }] });
  expect(arcs.map(({ minutes, zone, isCore }) => [minutes, zone, isCore])).toEqual([[6, 2, false], [11, 3, true], [6, 2, false], [11, 3, true], [6, 2, false]]);
  expect(arcs.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1);
  expect(arcs[3]?.start).toBeCloseTo(23 / 40);
});

test("sesi santai satu busur penuh di zona targetnya; istirahat kosong", () => {
  expect(dialArcs({ durationMin: 35, zoneTarget: 2, blocks: [] })).toEqual([{ minutes: 35, zone: 2, isCore: false, start: 0, share: 1 }]);
  expect(dialArcs({ durationMin: 0, zoneTarget: null, blocks: [] })).toEqual([]);
});
