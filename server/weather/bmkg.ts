// Prakiraan BMKG per kelurahan (arsitektur § 4.2; FR-WEA-01). Yang dikirim hanya kode kelurahan.
import { z } from "zod";
import { logger } from "../logger";
import type { Rain, Slot } from "../rules/weather";

const FORECAST_URL = "https://www.bmkg.go.id/publik/cuaca/";
const TIMEOUT_MS = 4_000;

/** Apakah BMKG punya prakiraan untuk kode kelurahan ini? null = BMKG tidak bisa ditanya sekarang. */
export async function hasForecast(adm4Code: string, fetchFn: typeof fetch = fetch): Promise<boolean | null> {
  try {
    const response = await fetchFn(`${FORECAST_URL}${adm4Code}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    await response.body?.cancel();
    if (response.ok) return true;
    if (response.status === 404) return false;
    logger.warn({ status: response.status }, "cek kelurahan BMKG gagal");
  } catch (err) {
    logger.warn({ err }, "cek kelurahan BMKG gagal");
  }
  return null;
}

const slotSchema = z.object({ datetime: z.iso.datetime(), t: z.number(), hu: z.number().min(0).max(100), ws: z.number().nonnegative(), weather_desc: z.string().max(60) });
const responseSchema = z.object({
  lokasi: z.object({ lat: z.number(), lon: z.number() }),
  data: z.array(z.object({ cuaca: z.array(z.array(slotSchema)) })).min(1),
});

/** BMKG tidak memberi persen peluang hujan, hanya jenisnya. "Hujan Sedang" ikut kelompok lebat supaya aman. */
function toRain(desc: string): Rain {
  if (/petir|badai/i.test(desc)) return "petir";
  if (/hujan/i.test(desc)) return /lebat|sedang/i.test(desc) ? "lebat" : "ringan";
  return "tidak";
}

export async function fetchForecast(adm4Code: string, { fetchFn, timeoutMs }: { fetchFn: typeof fetch; timeoutMs: number }): Promise<{ lat: number; lon: number; slots: Slot[] }> {
  const response = await fetchFn(`${FORECAST_URL}${adm4Code}`, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`BMKG menjawab ${response.status}`);
  const { lokasi, data } = responseSchema.parse(await response.json());
  const slots = data.flatMap(({ cuaca }) => cuaca.flat()).map((slot): Slot => ({
    at: slot.datetime, tempC: slot.t, humidity: slot.hu, windKmh: slot.ws, rain: toRain(slot.weather_desc), desc: slot.weather_desc,
  }));
  if (slots.length === 0) throw new Error("BMKG tidak mengirim prakiraan");
  return { lat: lokasi.lat, lon: lokasi.lon, slots };
}
