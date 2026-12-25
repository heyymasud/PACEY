"use client";

import { describeVerdict } from "../lib/verdict";
import type { WeatherView } from "../model/types";
import { VerdictIcon } from "./VerdictIcon";
import { useT } from "@/shared/i18n";

/** Putusan cuaca tepat di dekat sesi, supaya larangan tidak kalah dari perintah latihan. Hanya soal cuaca, bukan kondisi badan. */
export function WeatherVerdict({ weather }: { weather: WeatherView }) {
  const t = useT();
  const verdict = describeVerdict(t, weather);
  if (!verdict) return null;
  return (
    <div className="glass flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3">
      <VerdictIcon level={verdict.level} />
      <div className="min-w-[min(100%,9rem)] flex-1 wrap-anywhere">
        <p className="text-lg leading-tight font-bold">{verdict.title}</p>
        {verdict.detail && <p className="mt-1 max-w-prose text-base">{verdict.detail}</p>}
      </div>
    </div>
  );
}
