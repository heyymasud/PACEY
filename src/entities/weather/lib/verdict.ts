import { atTime } from "@/shared/lib";
import type { WeatherView } from "../model/types";
import { type T } from "@/shared/i18n";

const TITLES = { aman: "Cuaca aman", hati_hati: "Hati-hati", tunda: "Jangan berangkat" } as const;

/** Kata-kata putusan cuaca; null = tidak ada yang perlu diputuskan (belum ada prakiraan atau jam mulainya sudah lewat). */
export function describeVerdict(t: T, weather: WeatherView) {
  if (!weather.available || !weather.level) return null;
  const { level, tip, aqi, rideTime } = weather;
  return {
    level, isWarning: level !== "aman", title: `${t(TITLES[level])} ${atTime(t, rideTime)}`,
    detail: tip ?? (aqi === null ? t("Kualitas udara belum diketahui.") : null),
  };
}
