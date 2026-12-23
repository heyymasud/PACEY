import { describeSession, formatShortDate, type WeatherCard } from "@/entities/training-day";
import { formatTime } from "@/shared/lib";

const describePlace = (date: string, rideTime: string) => `${formatShortDate(date)}, ${formatTime(rideTime)}`;

/** Yang berubah saja: jam/hari, durasi, atau sesinya menjadi istirahat. */
export function describeWeatherChange({ from, to }: Pick<WeatherCard, "from" | "to">): { from: string; to: string } {
  const place = describePlace(from.date, from.rideTime);
  if (to.type === "jam") return { from: place, to: describePlace(from.date, to.rideTime) };
  if (to.type === "hari") return { from: place, to: formatShortDate(to.date) };
  return { from: describeSession(from), to: to.type === "istirahat" ? describeSession({ kind: "istirahat", durationMin: 0 }) : `${to.durationMin} menit` };
}
