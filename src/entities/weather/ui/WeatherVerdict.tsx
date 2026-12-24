import { AlertTriangle, CircleCheck, OctagonAlert } from "lucide-react";
import { formatTime } from "@/shared/lib";
import type { WeatherView } from "../model/types";

const LEVELS = {
  aman: { icon: CircleCheck, disc: "accent-fill", title: (time: string) => `Cuaca aman jam\u00a0${time}` },
  hati_hati: { icon: AlertTriangle, disc: "warn-block", title: (time: string) => `Hati-hati jam\u00a0${time}` },
  tunda: { icon: OctagonAlert, disc: "warn-block", title: (time: string) => `Jangan berangkat jam\u00a0${time}` },
} as const;

/** Putusan cuaca tepat di dekat sesi, supaya larangan tidak kalah dari perintah latihan. Hanya soal cuaca, bukan kondisi badan. */
export function WeatherVerdict({ weather }: { weather: WeatherView }) {
  if (!weather.available || !weather.level) return null;
  const { icon: Icon, disc, title } = LEVELS[weather.level];
  const detail = weather.tip ?? (weather.aqi === null ? "Kualitas udara belum diketahui." : null);
  return (
    <div className="glass flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3.5">
      <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${disc}`}><Icon size={23} strokeWidth={2.4} /></span>
      <div className="min-w-[min(100%,9rem)] flex-1 wrap-anywhere">
        <p className="text-lg leading-tight font-bold">{title(formatTime(weather.rideTime))}</p>
        {detail && <p className="mt-1 max-w-prose text-base">{detail}</p>}
      </div>
    </div>
  );
}
