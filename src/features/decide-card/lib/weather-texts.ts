import { describeSession, formatShortDate, type WeatherCard } from "@/entities/training-day";
import { formatTime } from "@/shared/lib";
import { type T } from "@/shared/i18n";

const describePlace = (t: T, date: string, rideTime: string) => `${formatShortDate(t, date)}, ${formatTime(t, rideTime)}`;

/** Yang berubah saja: jam/hari, durasi, atau sesinya menjadi istirahat. */
export function describeWeatherChange(t: T, { from, to }: Pick<WeatherCard, "from" | "to">): { from: string; to: string } {
  const place = describePlace(t, from.date, from.rideTime);
  if (to.type === "jam") return { from: place, to: describePlace(t, from.date, to.rideTime) };
  if (to.type === "hari") return { from: place, to: formatShortDate(t, to.date) };
  return { from: describeSession(t, from), to: to.type === "istirahat" ? describeSession(t, { kind: "istirahat", durationMin: 0 }) : t("{durationMin} menit", { durationMin: to.durationMin }) };
}
