"use client";

import { phaseLabel, type Week } from "@/entities/training-day";
import { useT } from "@/shared/i18n";
import { InfoTip, Panel, PanelPart, VALUE_CLASS } from "@/shared/ui";

/** Kenapa minggu ini disusun begini, dan bebannya (FR-DSB-02). */
export function WeekDetail({ week }: { week: Week }) {
  const t = useT();
  const { done, planned, unratedRides } = week.load;
  return (
    <Panel title={phaseLabel(t, week)}>
      <p className="max-w-prose text-base">{week.explanation}</p>
      <PanelPart>
        <InfoTip label={t("Beban")} term={t("Training load")}>{t("Gabungan lama dan beratnya ride menurut detak jantung. Angka rencana adalah perkiraan.")}</InfoTip>
        <p className="mt-0.5 text-sm font-semibold text-muted"><strong className={`mr-1 ${VALUE_CLASS} text-ink`}>{done}</strong>{t("dari {planned} rencana", { planned })}</p>
        {unratedRides > 0 && <p className="mt-1 text-sm text-muted">{t("{unratedRides} ride belum punya angka beban.", { unratedRides })}</p>}
      </PanelPart>
    </Panel>
  );
}
