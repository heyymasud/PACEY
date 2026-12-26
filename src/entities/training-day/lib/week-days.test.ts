import { expect, test } from "vitest";
import { weekDates } from "./week-days";

test("Senin sampai Minggu, juga dari hari Minggu dan melewati tahun", () => {
  expect(weekDates("2026-12-27")).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(weekDates("2026-12-28").at(-1)).toBe("2027-01-03");
});
