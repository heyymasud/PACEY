"use client";

import Link from "next/link";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import { InfoTip, INLINE_LINK_CLASS, LINK_CLASS, Panel } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";
import { useT } from "@/shared/i18n";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

function Missing({ missing }: { missing: "kelurahan" | "prakiraan" }) {
  const t = useT();
  if (missing === "prakiraan") return <p className="text-base text-muted">{t("Cuaca tidak tersedia. Bagian lain tetap bisa dipakai.")}</p>;
  return <p className="text-base">{t("Kelurahanmu belum diisi.")}{" "}<Link href={ROUTES.settings} className={INLINE_LINK_CLASS}>{t("Isi di Profil")}</Link></p>;
}

/** Prakiraan di jam gowes, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). Sebelum jam mulai, sarannya sudah tampil di WeatherVerdict. */
export function WeatherPanel({ weather }: { weather: WeatherView }) {
  const t = useT();
  return (
    <Panel title={t("Cuaca jam {time}", { time: formatTime(t, weather.rideTime) })}>
      {!weather.available ? <Missing missing={weather.missing} /> : (
        <>
          {weather.tip && !weather.level && <p className="mb-2 max-w-prose text-lg font-bold">{weather.tip}</p>}
          <p className="type-value">{t("{tempC}°C", { tempC: weather.tempC })}<span className="ml-2 inline-block text-base text-muted">{t("terasa {heatIndexC}°C", { heatIndexC: weather.heatIndexC })}</span></p>
          <p className="mt-1 text-base">{t("{capitalize}, angin {windKmh} km/jam", { capitalize: capitalize(weather.desc), windKmh: weather.windKmh })}</p>
          <div className="mt-3">
            <InfoTip label={t("Kualitas udara")} term={t("US AQI")}>{t("Angka polusi udara dari model, bukan alat ukur di dekatmu. Makin besar makin buruk; di atas 150 tidak sehat untuk siapa pun.")}</InfoTip>
            {weather.aqi === null ? <p className="mt-1 text-base text-muted">{t("Belum tersedia")}</p> : (
              <p className="mt-1 text-base"><span className="mr-1.5 type-heading">{weather.aqi}</span>{t("{airLabel} (perkiraan)", { airLabel: airLabel(t, weather.aqi) })}</p>
            )}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-5 text-sm text-muted">
            <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Sumber: BMKG")}</a>
            <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Kualitas udara: CAMS lewat Open-Meteo")}</a>
          </p>
        </>
      )}
    </Panel>
  );
}
