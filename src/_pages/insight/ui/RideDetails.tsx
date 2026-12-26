"use client";

import { ChevronDown } from "lucide-react";
import { InfoTip, LABEL_CLASS } from "@/shared/ui";
import { afterRideText, duringRideText } from "../lib/texts";
import type { Insight } from "../model/types";
import { type T, useT } from "@/shared/i18n";

/** intervals.icu bisa punya 7 zona; PACEY menggabungkan Zona 5 ke atas. */
function limitsText(t: T, { hr, zoneMin }: Insight["ride"]): string {
  if (!zoneMin) return t("Tidak dapat dinilai untuk ride ini.");
  if (!hr || hr.limits.length < 5) return t("Batasnya mengikuti pengaturanmu.");
  return t("Batas atas Zona 1–4: {join} bpm. Di atasnya Zona 5.", { join: hr.limits.slice(0, 4).join(", ") });
}

function Detail({ title, info, children }: { title: string; info?: { term: string; text: string }; children: React.ReactNode }) {
  return <div className="border-t border-rule px-5 py-3">{info ? <InfoTip heading="h3" label={title} term={info.term}>{info.text}</InfoTip> : <h3 className={`mb-1 ${LABEL_CLASS}`}>{title}</h3>}{children}</div>;
}

/** Data dan makan, tertutup sampai dibuka. Semua angka dari mesin aturan. */
export function RideDetails({ insight: { ride, text, fueling } }: { insight: Insight }) {
  const t = useT();
  return (
    <details className="group surface">
      <summary className="flex min-h-14 items-center justify-between gap-3 rounded-card px-5 type-heading hover:underline focus-visible:-outline-offset-4">{t("Detail")}<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <Detail title={t("Zona detak jantung")} info={{ term: t("Zona HR"), text: t("Detak jantung dibagi menjadi beberapa tingkat, dari sangat santai sampai sangat berat. Batasnya dari pengaturanmu di intervals.icu.") }}><p className="max-w-prose text-base">{limitsText(t, ride)}</p></Detail>
      <Detail title={t("Beban latihan")} info={{ term: t("Training load"), text: t("Gabungan lama dan beratnya ride menurut detak jantung.") }}><p className="text-2xl leading-tight font-bold tracking-tight">{ride.load ?? <span className="text-base font-normal text-muted">{t("Belum ada")}</span>}</p></Detail>
      {text.comparison && <Detail title={t("Dibanding sebelumnya")}><p className="max-w-prose text-base">{text.comparison}</p></Detail>}
      <Detail title={t("Makan & minum saat ride")}><p className="max-w-prose text-base">{duringRideText(t, fueling, ride.minutes)}</p></Detail>
      {!fueling.medical && <Detail title={t("Setelah ride")}><p className="max-w-prose text-base">{afterRideText(t, fueling)}</p></Detail>}
    </details>
  );
}
