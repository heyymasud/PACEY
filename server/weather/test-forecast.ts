// Pembantu uji: BMKG dan Open-Meteo palsu per kelurahan (hanya diimpor *.test.ts).
import { getOwnerPool } from "../db";

export type FakeSlot = { at: string; desc?: string; t?: number; hu?: number };
const SLOT_MS = 3 * 3_600_000;

/** Slot 3 jam dari `from` selama `days` hari; `changes` menimpa slot yang berisi jam itu. */
export function fakeSlots(from: string, days: number, changes: FakeSlot[] = []) {
  return Array.from({ length: days * 8 }, (_, i) => {
    const start = Date.parse(from) + i * SLOT_MS;
    const change = changes.find(({ at }) => Date.parse(at) >= start && Date.parse(at) < start + SLOT_MS);
    return { datetime: new Date(start).toISOString().replace(".000Z", "Z"), t: change?.t ?? 26, hu: change?.hu ?? 80, ws: 5, weather_desc: change?.desc ?? "Berawan" };
  });
}

export function fakeWeather({ slots, aqi = 60, place }: { slots: object[] | "mati"; aqi?: number | "mati"; place: number }) {
  const urls: string[] = [];
  const fetchFn = (async (input: string | URL | Request) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("bmkg")) {
      if (slots === "mati") throw new TypeError("fetch failed");
      return Response.json({ lokasi: { lat: -(place % 80), lon: 170 + place / 1000 }, data: [{ cuaca: [slots] }] });
    }
    if (aqi === "mati") return new Response("", { status: 503 });
    return Response.json({ hourly: { time: Array.from({ length: 96 }, (_, i) => new Date(Date.parse("2026-12-22T00:00:00Z") + i * 3_600_000).toISOString().slice(0, 16)), us_aqi: Array.from({ length: 96 }, () => aqi) } });
  }) as typeof fetch;
  return { fetchFn, urls };
}

/** Kelurahan yang tidak dipakai uji lain, supaya simpanan prakiraan tidak saling memengaruhi. */
export async function pickWilayah(offset: number): Promise<string> {
  const { rows } = await getOwnerPool().query<{ adm4_code: string }>("select adm4_code from wilayah order by adm4_code desc offset $1 limit 1", [offset]);
  const code = rows[0]?.adm4_code;
  if (!code) throw new Error("data wilayah belum diimpor");
  return code;
}

export async function clearForecasts(codes: string[]): Promise<void> {
  await getOwnerPool().query("delete from aqi_snapshot where geo_key in (select round(lat, 2) || ',' || round(lon, 2) from weather_snapshot where adm4_code = any($1))", [codes]);
  await getOwnerPool().query("delete from weather_snapshot where adm4_code = any($1)", [codes]);
}
