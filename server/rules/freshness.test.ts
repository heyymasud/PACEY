import { expect, test } from "vitest";
import { freshnessLabel, freshnessPct } from "./freshness";

test.each([
  [40, 50, -25],
  [50, 40, 20],
  [0, 12, null], // AC-DAT-03
  [null, 12, null],
  [40, null, null], // EC-DAT-07
])("freshnessPct(%s, %s) → %s", (ctl, atl, expected) => {
  expect(freshnessPct(ctl, atl)).toBe(expected);
});

test.each([
  [5.1, "segar"],
  [5, "seimbang"],
  [-10, "seimbang"],
  [-10.1, "sedikit_lelah"],
  [-30, "sedikit_lelah"],
  [-30.1, "lelah"],
])("freshnessLabel(%s) → %s", (pct, expected) => {
  expect(freshnessLabel(pct)).toBe(expected);
});
