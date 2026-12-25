import { expect, test } from "vitest";
import { formatWeek } from "./format-week";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("rentang minggu, juga lintas bulan", () => {
  expect(formatWeek(t, "2026-12-14")).toBe("14–20 Desember");
  expect(formatWeek(t, "2026-11-30")).toBe("30 November – 6 Desember");
});
