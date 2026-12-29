"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { LABEL_CLASS } from "@/shared/ui";
import { afterRideText, duringRideText } from "../lib/texts";
import type { DetailSection, Insight } from "../model/types";
import { useT } from "@/shared/i18n";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <div className="break-inside-avoid border-t border-rule px-5 py-4"><h3 className={`mb-1.5 ${LABEL_CLASS}`}>{title}</h3>{children}</div>;
}

/** Bagian santai ride ini dibanding ride sebelumnya. */
function EasyBars({ bars }: Pick<DetailSection, "bars">) {
  const t = useT();
  return (
    <>
      <p className="mt-4 text-sm text-muted">{t("Bagian ride yang santai")}</p>
      <ul className="mt-1.5 flex flex-col gap-2">
        {bars.map(({ label, pct }, i) => (
          <li key={i} className={`grid grid-cols-[minmax(4.5rem,auto)_1fr_3rem] items-center gap-3 text-base ${i === 0 ? "font-bold" : ""}`}>
            <span>{label}</span>
            <span aria-hidden className="well block h-3.5 rounded-full p-0.5"><span className={`block h-full rounded-full forced-colors:bg-[CanvasText] ${i === 0 ? "bg-ink" : "bg-edge"}`} style={{ width: `${pct}%` }} /></span>
            <span className="text-right">{pct}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function DetailBody({ section: { lead, rows, bars } }: { section: DetailSection }) {
  return (
    <>
      {lead && <p className="max-w-prose text-base not-last:mb-3">{lead}</p>}
      {rows.length > 0 && (
        <ul>
          {rows.map(({ label, value, note }) => (
            <li key={label} className="border-t border-rule py-2.5 first:border-0 first:pt-0 last:pb-0">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-base"><strong>{label}</strong><strong>{value}</strong></span>
              {note && <span className="block max-w-prose text-base text-muted">{note}</span>}
            </li>
          ))}
        </ul>
      )}
      {bars.length > 0 && <EasyBars bars={bars} />}
    </>
  );
}

/** Alasan, perbandingan, kondisi, dan makan; tertutup sampai dibuka. Semua angka dari mesin aturan. */
export function RideDetails({ insight: { ride, details, fueling } }: { insight: Insight }) {
  const t = useT();
  return (
    <details className="group surface">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-card px-5 type-heading hover:underline focus-visible:-outline-offset-4">{t("Detail")}<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <div className="lg:columns-2 lg:gap-0">
        {details.map((section) => <Section key={section.title} title={section.title}><DetailBody section={section} /></Section>)}
        <Section title={t("Makan & minum")}>
          <p className="max-w-prose text-base"><strong>{t("Saat ride.")}</strong> {duringRideText(t, fueling, ride.minutes)}</p>
          {!fueling.medical && <p className="mt-2 max-w-prose text-base"><strong>{t("Setelah ride.")}</strong> {afterRideText(t, fueling)}</p>}
        </Section>
      </div>
    </details>
  );
}
