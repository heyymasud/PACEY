import type { WeatherCard } from "@/entities/training-day";
import { describeVerdict, type WeatherView } from "@/entities/weather";
import { type T } from "@/shared/i18n";

/** Peringatan yang menyatu dengan usulannya, supaya larangan dan jalan keluarnya satu kartu. null = cuacanya untuk jam atau hari lain. */
export function cardWarning(t: T, card: WeatherCard | null, weather: WeatherView | null, date: string) {
  if (!card || !weather || card.from.date !== date || card.from.rideTime !== weather.rideTime) return null;
  const verdict = describeVerdict(t, weather);
  return verdict?.isWarning ? verdict : null;
}
