import Link from "next/link";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import { INLINE_LINK_CLASS, LINK_CLASS } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";

/** Prakiraan jam gowes dalam satu paragraf, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). `hasTip`: sarannya belum tampil di tempat lain. */
export function WeatherLine({ weather, hasTip }: { weather: WeatherView; hasTip: boolean }) {
  const time = `jam\u00a0${formatTime(weather.rideTime)}`;
  if (!weather.available) {
    return weather.missing === "kelurahan"
      ? <p className="text-base">Cuaca {time} belum ada karena kelurahanmu kosong. <Link href={ROUTES.settings} className={INLINE_LINK_CLASS}>Isi di Pengaturan</Link></p>
      : <p className="text-base text-muted">Cuaca {time} tidak tersedia. Bagian lain tetap bisa dipakai.</p>;
  }
  const { tip, tempC, heatIndexC, desc, windKmh, aqi } = weather;
  return (
    <section aria-label={`Cuaca ${time}`} className="text-base text-muted">
      {hasTip && tip && <p className="mb-2 max-w-prose text-lg font-bold text-ink">{tip}</p>}
      <p className="max-w-prose">
        Cuaca {time}: {tempC}°C, terasa {heatIndexC}°C, {desc.toLowerCase()}, angin {windKmh} km/jam. {aqi === null ? "Kualitas udara belum tersedia." : `Udara ${aqi}, ${airLabel(aqi)} (perkiraan).`}
      </p>
      <p className="flex flex-wrap gap-x-4 text-sm">
        <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>Sumber: BMKG</a>
        <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>CAMS lewat Open-Meteo</a>
      </p>
    </section>
  );
}
