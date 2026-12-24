import type { WeatherCard } from "@/entities/training-day";
import { describeVerdict, type WeatherView } from "@/entities/weather";

/** Peringatan yang menyatu dengan usulannya, supaya larangan dan jalan keluarnya satu kartu. null = cuacanya untuk jam atau hari lain. */
export function cardWarning(card: WeatherCard | null, weather: WeatherView | null, date: string) {
  if (!card || !weather || card.from.date !== date || card.from.rideTime !== weather.rideTime) return null;
  const verdict = describeVerdict(weather);
  return verdict?.isWarning ? verdict : null;
}
