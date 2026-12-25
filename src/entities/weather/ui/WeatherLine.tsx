"use client";

import Link from "next/link";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { atTime } from "@/shared/lib";
import { INLINE_LINK_CLASS, LINK_CLASS } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";
import { useT } from "@/shared/i18n";

/** Prakiraan jam gowes dalam satu paragraf, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). `hasTip`: sarannya belum tampil di tempat lain. */
export function WeatherLine({ weather, hasTip }: { weather: WeatherView; hasTip: boolean }) {
  const t = useT();
  const time = atTime(t, weather.rideTime);
  if (!weather.available) {
    return weather.missing === "kelurahan"
      ? <p className="text-base">{t("Cuaca {time} belum ada karena kelurahanmu kosong.", { time })}{" "}<Link href={ROUTES.settings} className={INLINE_LINK_CLASS}>{t("Isi di Pengaturan")}</Link></p>
      : <p className="text-base text-muted">{t("Cuaca {time} tidak tersedia. Bagian lain tetap bisa dipakai.", { time })}</p>;
  }
  const { tip, tempC, heatIndexC, desc, windKmh, aqi } = weather;
  return (
    <section aria-label={t("Cuaca {time}", { time })} className="text-base text-muted">
      {hasTip && tip && <p className="mb-2 max-w-prose text-lg font-bold text-ink">{tip}</p>}
      <p className="max-w-prose">
        {t("Cuaca {time}: {tempC}°C, terasa {heatIndexC}°C, {desc}, angin {windKmh} km/jam. {nilai}", { time, tempC, heatIndexC, desc: desc.toLowerCase(), windKmh, nilai: aqi === null ? t("Kualitas udara belum tersedia.") : t("Udara {aqi}, {airLabel} (perkiraan).", { aqi, airLabel: airLabel(t, aqi) }) })}
      </p>
      <p className="flex flex-wrap gap-x-4 text-sm">
        <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Sumber: BMKG")}</a>
        <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("CAMS lewat Open-Meteo")}</a>
      </p>
    </section>
  );
}
