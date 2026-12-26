"use client";

import { phaseLabel, type Week } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { InfoTip, Panel } from "@/shared/ui";

/** Kenapa minggu ini disusun begini, dan bebannya (FR-DSB-02). */
export function WeekDetail({ week }: { week: Week }) {
  const t = useT();
  const { done, planned, unratedRides } = week.load;
  return (
    <Panel title={phaseLabel(t, week)}>
      <p className="max-w-prose text-base">{week.explanation}</p>
      <div className="mt-4 border-t border-rule pt-4">
        <InfoTip label={t("Beban")} term={t("Training load")}>{t("Gabungan lama dan beratnya ride menurut detak jantung. Angka rencana adalah perkiraan.")}</InfoTip>
        <p className="mt-0.5 text-base text-muted"><strong className="mr-1 text-2xl font-bold tracking-tight text-ink">{done}</strong>{t("dari {planned} rencana", { planned })}</p>
        {unratedRides > 0 && <p className="mt-1 text-sm text-muted">{t("{unratedRides} ride belum punya angka beban.", { unratedRides })}</p>}
      </div>
    </Panel>
  );
}
