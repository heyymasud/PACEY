"use client";

import Link from "next/link";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { atTime } from "@/shared/lib";
import { DataField, INLINE_LINK_CLASS, LINK_CLASS } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";
import { useT } from "@/shared/i18n";

/** Prakiraan jam gowes dalam tiga angka, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). `hasTip`: sarannya belum tampil di tempat lain. */
export function WeatherLine({ weather, hasTip }: { weather: WeatherView; hasTip: boolean }) {
  const t = useT();
  const time = atTime(t, weather.rideTime);
  if (!weather.available) {
    return weather.missing === "kelurahan"
      ? <p className="text-base">{t("Cuaca {time} belum ada karena kelurahanmu kosong.", { time })}{" "}<Link href={ROUTES.settings} className={INLINE_LINK_CLASS}>{t("Isi di Profil")}</Link></p>
      : <p className="text-base text-muted">{t("Cuaca {time} tidak tersedia. Bagian lain tetap bisa dipakai.", { time })}</p>;
  }
  const { tip, tempC, heatIndexC, desc, windKmh, aqi } = weather;
  return (
    <section aria-label={t("Cuaca {time}", { time })}>
      <h2 className="type-heading">{t("Cuaca {time}", { time })}</h2>
      <p className="mb-3 text-base text-muted">{desc}. {t("Terasa {heatIndexC}°C.", { heatIndexC })} {aqi === null ? t("Kualitas udara belum tersedia.") : t("Udara {airLabel} (perkiraan).", { airLabel: airLabel(t, aqi) })}</p>
      {hasTip && tip && <p className="mb-3 max-w-prose text-base font-semibold">{tip}</p>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,5rem),1fr))] gap-x-4 gap-y-3 [&>div+div]:border-l [&>div+div]:border-rule [&>div+div]:pl-4">
        <DataField label={t("Suhu")} value={tempC} unit="°C" />
        <DataField label={t("Angin")} value={windKmh} unit={t("km/jam")} />
        <DataField label={t("Udara")} value={aqi} unit={t("AQI")} />
      </div>
      <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
        <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Sumber: BMKG")}</a>
        <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("CAMS lewat Open-Meteo")}</a>
      </p>
    </section>
  );
}
