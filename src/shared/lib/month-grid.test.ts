import { expect, test } from "vitest";
import { monthGrid, shiftMonth } from "./month-grid";

test("bulan mulai Senin dan memuat semua tanggalnya", () => {
  const january = monthGrid("2027-01"); // 1 Januari 2027 = Jumat
  expect(january.slice(0, 5)).toEqual([null, null, null, null, "2027-01-01"]);
  expect(january.at(-1)).toBe("2027-01-31");
  expect(monthGrid("2028-02").at(-1)).toBe("2028-02-29");
  expect(monthGrid("2027-02")[0]).toBe("2027-02-01"); // Senin
});

test("geser bulan melewati tahun", () => {
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
});
