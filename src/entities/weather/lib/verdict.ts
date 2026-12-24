import { formatTime } from "@/shared/lib";
import type { WeatherView } from "../model/types";

const TITLES = { aman: "Cuaca aman", hati_hati: "Hati-hati", tunda: "Jangan berangkat" } as const;

/** Kata-kata putusan cuaca; null = tidak ada yang perlu diputuskan (belum ada prakiraan atau jam mulainya sudah lewat). */
export function describeVerdict(weather: WeatherView) {
  if (!weather.available || !weather.level) return null;
  const { level, tip, aqi, rideTime } = weather;
  return {
    level, isWarning: level !== "aman", title: `${TITLES[level]} jam\u00a0${formatTime(rideTime)}`,
    detail: tip ?? (aqi === null ? "Kualitas udara belum diketahui." : null),
  };
}
