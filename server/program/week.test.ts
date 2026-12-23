import { expect, test } from "vitest";
import { targetWeekStart, weekdayOf } from "./week";

test("0 = Senin, 6 = Minggu", () => expect(["2026-12-21", "2026-12-27"].map(weekdayOf)).toEqual([0, 6]));

test.each([
  ["2026-12-21", 0, "2026-12-21"],
  ["2026-12-27", 19 * 60 - 1, "2026-12-21"],
  ["2026-12-27", 19 * 60, "2026-12-28"],
  ["2026-12-26", 23 * 60, "2026-12-21"],
])("BR-NTF-01: %s menit %i → minggu %s", (date, minutes, monday) => expect(targetWeekStart({ date, minutes })).toBe(monday));
