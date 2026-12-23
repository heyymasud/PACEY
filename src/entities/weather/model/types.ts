/** Cuaca jam gowes dari server; angkanya keadaan terburuk selama ride (FR-WEA-01/02). */
export type WeatherView =
  | { available: false; rideTime: string; missing: "kelurahan" | "prakiraan" }
  | { available: true; rideTime: string; tempC: number; heatIndexC: number; windKmh: number; desc: string; aqi: number | null; tip: string | null };
