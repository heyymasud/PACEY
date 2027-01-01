"use client";

import { EXTERNAL_URLS } from "@/shared/config";
import { atTime } from "@/shared/lib";
import { DataField, LINK_CLASS, Panel, PanelPart, STATS_CLASS } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";
import { WeatherMissing } from "./WeatherMissing";
import { useT } from "@/shared/i18n";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

/** Prakiraan jam gowes dalam tiga angka, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). `hasTip`: sarannya belum tampil di tempat lain; bawaannya sejak sesi mulai, saat WeatherVerdict tidak ada lagi. */
export function WeatherLine({ weather, hasTip = weather.available && !weather.level }: { weather: WeatherView; hasTip?: boolean }) {
  const t = useT();
  const title = t("Cuaca {time}", { time: atTime(t, weather.rideTime) });
  if (!weather.available) return <Panel title={title}><WeatherMissing missing={weather.missing} /></Panel>;
  const { tip, tempC, heatIndexC, desc, windKmh, aqi } = weather;
  return (
    <Panel title={title}>
      {hasTip && tip && <p className="mb-2 max-w-prose text-lg font-bold">{tip}</p>}
      <p className="mb-3 text-base text-muted">{capitalize(desc)}. {t("Terasa {heatIndexC}°C.", { heatIndexC })} {aqi === null ? t("Kualitas udara belum tersedia.") : t("Udara {airLabel} (perkiraan).", { airLabel: airLabel(t, aqi) })}</p>
      <div className={STATS_CLASS}>
        <DataField label={t("Suhu")} value={tempC} unit="°C" />
        <DataField label={t("Angin")} value={windKmh} unit={t("km/jam")} />
        <DataField label={t("Udara")} value={aqi} unit={t("AQI")} info={{ term: t("US AQI"), text: t("Angka polusi udara dari model, bukan alat ukur di dekatmu. Makin besar makin buruk; di atas 150 tidak sehat untuk siapa pun.") }} />
      </div>
      <PanelPart><p className="-my-3 flex flex-wrap gap-x-4 text-sm text-muted">
        <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Sumber: BMKG")}</a>
        <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("CAMS lewat Open-Meteo")}</a>
      </p></PanelPart>
    </Panel>
  );
}
