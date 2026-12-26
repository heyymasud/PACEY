import type { Schedule } from "@/entities/athlete";

export const DEFAULT_MINUTES = 60;
/** Batas server/profile/schema.ts, untuk menandai hari yang salah. */
export const MIN_MINUTES = 30;
export const MAX_MINUTES = 600;
export const STEP_MINUTES = 15;
const DEFAULT_RIDE_TIME = "05:30"; // sama dengan config ntf.default_ride_time (FR-ONB-08)
/** Hari yang biasanya longgar didahulukan: Minggu, Sabtu, lalu Jumat ke Senin. */
const LONG_RIDE_PREFERENCE = [6, 5, 4, 3, 2, 1, 0];

export const EMPTY_SCHEDULE: Schedule = {
  days: Array.from({ length: 7 }, () => ({ available: false, maxMinutes: DEFAULT_MINUTES })),
  longRideWeekday: null,
  rideTime: DEFAULT_RIDE_TIME,
};

export const RIDE_TIMES = Array.from({ length: 48 }, (_, i) => {
  const value = `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
  return { value, label: value.replace(":", ".") };
});

/** Ubah satu hari. Hari ride panjang mengikuti hari terlonggar sampai pengguna memilih sendiri; pilihannya hanya pindah bila harinya tidak lagi bisa. */
export function setDay(schedule: Schedule, weekday: number, change: Partial<Schedule["days"][number]>, longRideChosen: boolean): Schedule {
  const days = schedule.days.map((day, i) => (i === weekday ? { ...day, ...change } : day));
  const current = schedule.longRideWeekday;
  const longRideWeekday = longRideChosen && current !== null && days[current]?.available ? current : (LONG_RIDE_PREFERENCE.find((day) => days[day]?.available) ?? null);
  return { ...schedule, days, longRideWeekday };
}
