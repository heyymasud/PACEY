import { describeVerdict } from "../lib/verdict";
import type { WeatherView } from "../model/types";
import { VerdictIcon } from "./VerdictIcon";

/** Putusan cuaca tepat di dekat sesi, supaya larangan tidak kalah dari perintah latihan. Hanya soal cuaca, bukan kondisi badan. */
export function WeatherVerdict({ weather }: { weather: WeatherView }) {
  const verdict = describeVerdict(weather);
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
