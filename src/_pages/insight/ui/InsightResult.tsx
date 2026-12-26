"use client";

import { Clock, type LucideIcon } from "lucide-react";
import { ASSESSMENT_LABELS, type Label } from "@/entities/assessment";
import { type T, useT } from "@/shared/i18n";
import { chartPct, factsText } from "../lib/texts";
import type { Insight } from "../model/types";

const TITLES: Record<Label, string> = { sesuai: "Sesuai rencana", sebagian: "Sebagian sesuai", belum_sesuai: "Belum sesuai" };

function pickTitle(t: T, assessment: NonNullable<Insight["assessment"]>): { title: string; icon: LucideIcon } {
  if (assessment.soFar) return { title: t("{riddenMin} dari {planMin} menit sejauh ini", { riddenMin: assessment.riddenMin, planMin: assessment.planMin }), icon: Clock };
  return { title: t(TITLES[assessment.label]), icon: ASSESSMENT_LABELS[assessment.label].icon };
}

/** Hasil hari itu dibanding rencana: hal utama di layar ini (FR-INS-02). Ride bebas tidak punya putusan, hanya catatannya. */
export function InsightResult({ insight }: { insight: Insight }) {
  const t = useT();
  const { assessment, dayRides, notes } = insight;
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
      {assessment && !assessment.soFar && <p className="mt-3 text-base text-muted">{factsText(t, chartPct(insight) === null ? assessment : { ...assessment, zonePct: null }, dayRides)}</p>}
      {notes.map((note) => <p key={note} className="mt-2 max-w-prose text-base">{note}</p>)}
    </section>
  );
}
