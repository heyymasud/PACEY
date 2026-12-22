import { expect, test } from "vitest";
import { EMPTY_SCHEDULE, RIDE_TIMES, setDay } from "./schedule";

test("hari ride panjang mengikuti hari yang bisa", () => {
  const tuesday = setDay(EMPTY_SCHEDULE, 1, { available: true }, false);
  expect(tuesday.longRideWeekday).toBe(1);
  expect(setDay(tuesday, 5, { available: true }, false).longRideWeekday).toBe(5); // belum dipilih sendiri → akhir pekan
  const chosen = setDay(tuesday, 5, { available: true }, true);
  expect(chosen.longRideWeekday).toBe(1); // pilihan pengguna tidak digeser selama masih bisa
  expect(setDay(chosen, 1, { available: false }, true).longRideWeekday).toBe(5);
  expect(setDay(tuesday, 1, { available: false }, true).longRideWeekday).toBeNull();
});

test("jam gowes: 48 pilihan, langkah 30 menit", () => {
  expect(RIDE_TIMES).toHaveLength(48);
  expect(RIDE_TIMES[11]).toEqual({ value: "05:30", label: "05.30" });
});
