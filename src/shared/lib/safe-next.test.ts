import { expect, test } from "vitest";
import { safeNext } from "./safe-next";

test.each([
  ["/sesi/12", "/sesi/12"],
  ["/sesi/12?tab=hr#zona", "/sesi/12?tab=hr#zona"],
  [null, "/hari-ini"],
  ["", "/hari-ini"],
  ["https://jahat.example", "/hari-ini"],
  ["//jahat.example", "/hari-ini"],
  ["/\\jahat.example", "/hari-ini"],
  ["/\t/jahat.example", "/hari-ini"],
  ["/\n/jahat.example", "/hari-ini"],
  ["/\r\\jahat.example", "/hari-ini"],
  ["/.//jahat.example", "/hari-ini"],
  ["//", "/hari-ini"],
  ["javascript:alert(1)", "/hari-ini"],
])("safeNext(%s) → %s", (input, expected) => {
  expect(safeNext(input, "/hari-ini")).toBe(expected);
});
