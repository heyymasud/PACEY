import { expect, test } from "vitest";
import { formatWeek } from "./format-week";

test("rentang minggu, juga lintas bulan", () => {
  expect(formatWeek("2026-12-14")).toBe("14–20 Desember");
  expect(formatWeek("2026-11-30")).toBe("30 November – 6 Desember");
});
