import { ChevronDown } from "lucide-react";
import { InfoTip, LABEL_CLASS } from "@/shared/ui";
import { afterRideText, duringRideText } from "../lib/texts";
import type { Insight } from "../model/types";

const ZONE_NAMES = ["Sangat santai", "Santai", "Sedang", "Berat", "Sangat berat"];

function ZoneBars({ zoneMin }: { zoneMin: number[] }) {
  const longest = Math.max(1, ...zoneMin);
  return (
    <ul className="mt-2 flex flex-col gap-2">
      {zoneMin.map((minutes, i) => (
        <li key={i}>
          <span className="flex flex-wrap justify-between gap-x-3 text-base"><span>Zona {i + 1} · {ZONE_NAMES[i]}</span><strong className="font-semibold">{minutes} menit</strong></span>
          <span aria-hidden className="mt-1 block h-3 border border-rule"><span className="block h-full bg-ink" style={{ width: `${(minutes / longest) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

function Detail({ title, info, children }: { title: string; info?: { term: string; text: string }; children: React.ReactNode }) {
  return <div className="border-t border-rule px-4 py-3">{info ? <InfoTip heading="h3" label={title} term={info.term}>{info.text}</InfoTip> : <h3 className={`mb-1 ${LABEL_CLASS}`}>{title}</h3>}{children}</div>;
}

/** Data dan makan, tertutup sampai dibuka. Semua angka dari mesin aturan. */
export function RideDetails({ insight: { ride, text, fueling } }: { insight: Insight }) {
  return (
    <details className="group border border-rule bg-field">
      <summary className="flex min-h-14 items-center justify-between gap-3 px-4 font-data text-2xl font-semibold hover:underline focus-visible:-outline-offset-4">Detail<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <Detail title="Detak jantung per zona" info={{ term: "Zona HR", text: "Detak jantung dibagi menjadi beberapa tingkat, dari sangat santai sampai sangat berat. Batasnya dari pengaturanmu di intervals.icu." }}>{ride.zoneMin ? <ZoneBars zoneMin={ride.zoneMin} /> : <p className="text-lg text-muted">Tidak dapat dinilai untuk ride ini.</p>}</Detail>
      <Detail title="Beban latihan" info={{ term: "Training load", text: "Gabungan lama dan beratnya ride menurut detak jantung." }}><p className="font-data text-3xl font-semibold">{ride.load ?? <span className="font-sans text-lg font-normal text-muted">Belum ada</span>}</p></Detail>
      {text.comparison && <Detail title="Dibanding sebelumnya"><p className="max-w-prose text-lg">{text.comparison}</p></Detail>}
      <Detail title="Makan & minum saat ride"><p className="max-w-prose text-lg">{duringRideText(fueling, ride.minutes)}</p></Detail>
      {!fueling.medical && <Detail title="Setelah ride"><p className="max-w-prose text-lg">{afterRideText(fueling)}</p></Detail>}
    </details>
  );
}
