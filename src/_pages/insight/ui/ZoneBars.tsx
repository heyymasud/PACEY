"use client";

import { describeFeel, ZONE_NAMES, zoneFill } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { bpmText } from "../lib/texts";
import type { ZoneTime } from "../model/types";

/** Zona 5 hanya tampil bila tercapai. */
const ALWAYS_SHOWN = 4;

/** Waktu per zona: rentang bpm, menit, dan bagiannya dari detak yang terekam, dengan rasanya di badan. Tidak menilai. */
export function ZoneBars({ zones, target }: { zones: ZoneTime[]; target: number | null }) {
  const t = useT();
  return (
    <section aria-labelledby="judul-zona">
      <h3 id="judul-zona" className="text-lg font-bold">{t("Waktu di tiap zona")}</h3>
      <p className="mt-1 text-base text-muted">{t("Persennya dari waktu yang detaknya terekam.")}</p>
      <ul className="mt-3.5 divide-y divide-rule">
        {zones.map(({ minutes, pct, bpm }, i) => (i < ALWAYS_SHOWN || minutes > 0) && (
          <li key={i} className="py-3.5 first:pt-0 last:pb-0">
            <span className="flex flex-wrap justify-between gap-x-3 text-base"><span><strong>{t("Z{nilai}", { nilai: i + 1 })}</strong> {t(ZONE_NAMES[i])}{i + 1 === target && ` ${t("(target)")}`}</span><strong>{t("{minutes} menit", { minutes })}</strong></span>
            <span className="flex flex-wrap justify-between gap-x-3 text-sm text-muted"><span>{bpm && bpmText(t, bpm)}</span><span>{pct}%</span></span>
            <span aria-hidden className="well mt-1.5 block h-4.5 rounded-full p-0.5"><span className={`draw-in block h-full rounded-full forced-colors:bg-[CanvasText] ${minutes > 0 ? "min-w-3" : ""} ${zoneFill(i + 1)}`} style={{ width: `${pct}%` }} /></span>
            <span className="mt-1 block text-base text-muted">{describeFeel(t, i + 1)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
