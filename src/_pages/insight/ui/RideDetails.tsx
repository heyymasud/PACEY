import { ChevronDown } from "lucide-react";
import { InfoTip, LABEL_CLASS } from "@/shared/ui";
import { afterRideText, duringRideText } from "../lib/texts";
import type { Insight } from "../model/types";

/** intervals.icu bisa punya 7 zona; PACEY menggabungkan Zona 5 ke atas. */
function limitsText({ hr, zoneMin }: Insight["ride"]): string {
  if (!zoneMin) return "Tidak dapat dinilai untuk ride ini.";
  if (!hr || hr.limits.length < 5) return "Batasnya mengikuti pengaturanmu.";
  return `Batas atas Zona 1–4: ${hr.limits.slice(0, 4).join(", ")} bpm. Di atasnya Zona 5.`;
}

function Detail({ title, info, children }: { title: string; info?: { term: string; text: string }; children: React.ReactNode }) {
  return <div className="border-t border-rule px-5 py-3">{info ? <InfoTip heading="h3" label={title} term={info.term}>{info.text}</InfoTip> : <h3 className={`mb-1 ${LABEL_CLASS}`}>{title}</h3>}{children}</div>;
}

/** Data dan makan, tertutup sampai dibuka. Semua angka dari mesin aturan. */
export function RideDetails({ insight: { ride, text, fueling } }: { insight: Insight }) {
  return (
    <details className="group surface">
      <summary className="flex min-h-14 items-center justify-between gap-3 rounded-card px-5 type-heading hover:underline focus-visible:-outline-offset-4">Detail<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <Detail title="Zona detak jantung" info={{ term: "Zona HR", text: "Detak jantung dibagi menjadi beberapa tingkat, dari sangat santai sampai sangat berat. Batasnya dari pengaturanmu di intervals.icu." }}><p className="max-w-prose text-lg">{limitsText(ride)}</p></Detail>
      <Detail title="Beban latihan" info={{ term: "Training load", text: "Gabungan lama dan beratnya ride menurut detak jantung." }}><p className="text-2xl leading-tight font-bold tracking-tight">{ride.load ?? <span className="text-lg font-normal text-muted">Belum ada</span>}</p></Detail>
      {text.comparison && <Detail title="Dibanding sebelumnya"><p className="max-w-prose text-lg">{text.comparison}</p></Detail>}
      <Detail title="Makan & minum saat ride"><p className="max-w-prose text-lg">{duringRideText(fueling, ride.minutes)}</p></Detail>
      {!fueling.medical && <Detail title="Setelah ride"><p className="max-w-prose text-lg">{afterRideText(fueling)}</p></Detail>}
    </details>
  );
}
