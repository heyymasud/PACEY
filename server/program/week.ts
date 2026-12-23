// Minggu mana yang harus disusun (BR-NTF-01, BR-PRG-16).
import { addDays, type LocalClock } from "../time";

const PLAN_FROM_MINUTES = 19 * 60; // BR-NTF-01: Minggu 19.00 waktu lokal

/** 0 = Senin … 6 = Minggu. */
export function weekdayOf(date: string): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export const mondayOf = (date: string): string => addDays(date, -weekdayOf(date));

/** Senin minggu yang programnya harus ada sekarang: minggu ini, atau minggu depan sejak Minggu 19.00. */
export function targetWeekStart({ date, minutes }: LocalClock): string {
  const monday = mondayOf(date);
  return weekdayOf(date) === 6 && minutes >= PLAN_FROM_MINUTES ? addDays(monday, 7) : monday;
}
