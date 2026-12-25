// Lencana (FR-GAM-04). Syaratnya dari config gam.badge.
import { addDays } from "../time";
import type { History, WeekFacts } from "./xp";

export type BadgeConfig = { ride_km: number; climb_m: number; total_km: number; weeks: [number, number]; week_ok_ratio: number; event_ratio: number };
/** Urutan tampil. */
export const BADGES = ["sesi_pertama", "ride_jauh", "tanjakan", "konsisten_1", "konsisten_2", "total_km", "event"] as const;
export type BadgeKey = (typeof BADGES)[number];
export type EarnedBadge = { key: BadgeKey; date: string };

export const isConsistent = ({ planned, done }: Pick<WeekFacts, "planned" | "done">, okRatio: number): boolean => planned > 0 && done.length >= planned * okRatio;

/** Tanggal deretan minggu konsisten pertama kali mencapai `length`. Minggu tanpa sesi (jeda, sakit) dilewati tanpa memutusnya. */
function findStreak(weeks: WeekFacts[], length: number, okRatio: number): string | undefined {
  let streak = 0;
  for (const week of weeks.filter(({ planned }) => planned > 0)) {
    streak = isConsistent(week, okRatio) ? streak + 1 : 0;
    if (streak === length) return addDays(week.weekStart, 6);
  }
  return undefined;
}

export function listBadges({ today, sessions, rides, events }: History, weeks: WeekFacts[], config: BadgeConfig): EarnedBadge[] {
  const byDate = rides.toSorted((a, b) => a.date.localeCompare(b.date));
  const over = weeks.filter(({ weekStart }) => addDays(weekStart, 6) < today);
  let km = 0;
  const dates: Record<BadgeKey, string | undefined> = {
    sesi_pertama: sessions.filter(({ label }) => label !== null).map(({ date }) => date).sort()[0],
    ride_jauh: byDate.find((ride) => ride.km >= config.ride_km)?.date,
    tanjakan: byDate.find(({ climbM }) => climbM >= config.climb_m)?.date,
    konsisten_1: findStreak(over, config.weeks[0], config.week_ok_ratio),
    konsisten_2: findStreak(over, config.weeks[1], config.week_ok_ratio),
    total_km: byDate.find((ride) => (km += ride.km) >= config.total_km)?.date,
    // FR-EVT-06
    event: byDate.find((ride) => events.some(({ date, km: target }) => date === ride.date && ride.km >= target * config.event_ratio))?.date,
  };
  return BADGES.flatMap((key) => (dates[key] ? [{ key, date: dates[key] }] : []));
}
