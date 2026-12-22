import { logger } from "../logger";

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
