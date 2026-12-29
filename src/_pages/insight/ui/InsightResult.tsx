"use client";

import { Check, CircleHelp, Clock, type LucideIcon, Minus } from "lucide-react";
import { ASSESSMENT_LABELS, type Label } from "@/entities/assessment";
import { type T, useT } from "@/shared/i18n";
import type { Insight, Reason } from "../model/types";

const TITLES: Record<Label, string> = { sesuai: "Sesuai rencana", sebagian: "Sebagian sesuai", belum_sesuai: "Belum sesuai" };
const REASON_STATES: Record<Reason["state"], { icon: LucideIcon; text: string }> = {
  cukup: { icon: Check, text: "Terpenuhi" }, kurang: { icon: Minus, text: "Belum terpenuhi" }, kosong: { icon: CircleHelp, text: "Belum dinilai" },
};

function pickTitle(t: T, { label, soFar, timeOnly, riddenMin, planMin }: NonNullable<Insight["assessment"]>): { title: string; icon: LucideIcon } {
  if (soFar) return { title: t("{riddenMin} dari {planMin} menit sejauh ini", { riddenMin, planMin }), icon: Clock };
  return { title: timeOnly && label === "sesuai" ? t("Waktunya sesuai") : t(TITLES[label]), icon: ASSESSMENT_LABELS[label].icon };
}

function ReasonRow({ reason: { label, value, note, state } }: { reason: Reason }) {
  const t = useT();
  const { icon: Icon, text } = REASON_STATES[state];
  return (
    <li className="flex items-start gap-3 border-t border-rule py-3 last:pb-0">
      <span className="well grid size-8 shrink-0 place-items-center rounded-full"><Icon aria-hidden size={18} strokeWidth={2.6} /><span className="sr-only">{t(text)}</span></span>
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="text-lg">{label}</strong><strong className="text-base">{value}</strong></span>
        {note && <span className="block text-base text-muted">{note}</span>}
      </span>
    </li>
  );
}

/** Hasil hari itu dibanding rencana beserta alasannya: hal utama di layar ini (FR-INS-02). Ride bebas tidak punya putusan, hanya catatannya. */
export function InsightResult({ insight: { assessment, reasons, notes } }: { insight: Insight }) {
  const t = useT();
  if (!assessment && notes.length === 0) return null;
  const result = assessment && pickTitle(t, assessment);
  return (
    <section className={result ? "hero p-5" : ""}>
      {result && (
        <div className="flex items-center gap-3.5">
          <span aria-hidden className="accent-fill grid size-[min(3rem,14vw)] shrink-0 place-items-center rounded-full"><result.icon size={26} strokeWidth={2.6} /></span>
          <h2 className="min-w-0 wrap-anywhere type-value">{result.title}</h2>
        </div>
      )}
      {reasons.length > 0 && <ul className="mt-4 lg:grid lg:grid-cols-2 lg:gap-x-10">{reasons.map((reason) => <ReasonRow key={reason.label} reason={reason} />)}</ul>}
      {notes.map((note) => <p key={note} className="mt-3 max-w-prose text-base">{note}</p>)}
    </section>
  );
}
