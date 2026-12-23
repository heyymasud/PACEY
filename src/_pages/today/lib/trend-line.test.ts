import { expect, test } from "vitest";
import { trendLine } from "./trend-line";

test("x mengikuti tanggal, nilai terbesar di atas", () => {
  expect(trendLine([{ date: "2026-12-01", value: 10 }, { date: "2026-12-02", value: 20 }, { date: "2026-12-05", value: 15 }])).toBe("0.0,40.0 25.0,0.0 100.0,20.0");
});

test("nilai rata tidak membagi dengan nol", () => {
  expect(trendLine([{ date: "2026-12-01", value: 5 }, { date: "2026-12-02", value: 5 }])).toBe("0.0,20.0 100.0,20.0");
});
