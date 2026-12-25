"use client";

import { HrChart } from "@/entities/training-day";
import { chartPct } from "../lib/texts";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

/** Naik turunnya detak, atau alasan detaknya tidak dinilai (FR-INS-07). */
export function HeartPanel({ insight }: { insight: Insight }) {
  const t = useT();
  const { ride, assessment, limitations } = insight;
  if (!ride.hr && limitations.length === 0) return null;
  const zonePct = chartPct(insight);
  return (
    <section aria-labelledby="judul-detak" className="glass p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3"><h2 id="judul-detak" className="type-heading">{t("Detak jantung")}</h2>{zonePct !== null && <strong className="text-base">{t("{zonePct}% di target", { zonePct })}</strong>}</div>
      {ride.hr && <HrChart hr={ride.hr} target={assessment?.zoneTarget} isDetailed />}
      {limitations.map((limit) => <p key={limit} className="mt-2 max-w-prose text-base text-muted">{limit}</p>)}
    </section>
  );
}
