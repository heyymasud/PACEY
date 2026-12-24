import Link from "next/link";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import { InfoTip, LINK_CLASS, Panel } from "@/shared/ui";
import { airLabel } from "../lib/air-label";
import type { WeatherView } from "../model/types";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

function Missing({ missing }: { missing: "kelurahan" | "prakiraan" }) {
  if (missing === "prakiraan") return <p className="text-lg text-muted">Cuaca tidak tersedia. Bagian lain tetap bisa dipakai.</p>;
  return <p className="text-lg">Kelurahanmu belum diisi. <Link href={ROUTES.settings} className={LINK_CLASS}>Isi di Pengaturan</Link></p>;
}

/** Prakiraan di jam gowes, dengan sumbernya (wajib oleh BMKG dan Open-Meteo). `hasVerdict`: sarannya sudah tampil di WeatherVerdict. */
export function WeatherPanel({ weather, hasVerdict = false }: { weather: WeatherView; hasVerdict?: boolean }) {
  return (
    <Panel title={`Cuaca jam ${formatTime(weather.rideTime)}`}>
      {!weather.available ? <Missing missing={weather.missing} /> : (
        <>
          {weather.tip && !(hasVerdict && weather.level) && <p className="mb-2 max-w-prose text-lg font-bold">{weather.tip}</p>}
          <p className="type-value">{weather.tempC}°C<span className="ml-2 inline-block text-lg text-muted">terasa {weather.heatIndexC}°C</span></p>
          <p className="mt-1 text-lg">{capitalize(weather.desc)}, angin {weather.windKmh} km/jam</p>
          <div className="mt-3">
            <InfoTip label="Kualitas udara" term="US AQI">Angka polusi udara dari model, bukan alat ukur di dekatmu. Makin besar makin buruk; di atas 150 tidak sehat untuk siapa pun.</InfoTip>
            {weather.aqi === null ? <p className="mt-1 text-lg text-muted">Belum tersedia</p> : (
              <p className="mt-1 text-lg"><span className="mr-1.5 type-heading">{weather.aqi}</span>{airLabel(weather.aqi)} (perkiraan)</p>
            )}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-5 text-base text-muted">
            <a href={EXTERNAL_URLS.bmkg} target="_blank" rel="noreferrer" className={LINK_CLASS}>Sumber: BMKG</a>
            <a href={EXTERNAL_URLS.openMeteo} target="_blank" rel="noreferrer" className={LINK_CLASS}>Kualitas udara: CAMS lewat Open-Meteo</a>
          </p>
        </>
      )}
    </Panel>
  );
}
