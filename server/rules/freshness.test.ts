import { expect, test } from "vitest";
import { freshnessPct } from "./freshness";

test.each([
  [40, 50, -25],
  [50, 40, 20],
  [0, 12, null], // AC-DAT-03
  [null, 12, null],
  [40, null, null], // EC-DAT-07
])("freshnessPct(%s, %s) → %s", (ctl, atl, expected) => {
  expect(freshnessPct(ctl, atl)).toBe(expected);
});
