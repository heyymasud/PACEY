// US AQI per jam dari Open-Meteo (CAMS) (arsitektur § 4.2; FR-WEA-02). Yang dikirim hanya koordinat kelurahan, dibulatkan 2 desimal (±1 km).
import { z } from "zod";
import type { AqiHour } from "../rules/weather";

const API_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const responseSchema = z.object({ hourly: z.object({ time: z.array(z.string()), us_aqi: z.array(z.number().nullable()) }) });

export async function fetchAirQuality(lat: string, lon: string, { fetchFn, timeoutMs }: { fetchFn: typeof fetch; timeoutMs: number }): Promise<AqiHour[]> {
  const query = new URLSearchParams({ latitude: lat, longitude: lon, hourly: "us_aqi", timezone: "GMT", forecast_days: "4" });
  const response = await fetchFn(`${API_URL}?${query}`, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`Open-Meteo menjawab ${response.status}`);
  const { time, us_aqi } = responseSchema.parse(await response.json()).hourly;
  return time.flatMap((at, i) => (us_aqi[i] == null ? [] : [{ at: `${at}:00Z`, aqi: us_aqi[i] }]));
}
