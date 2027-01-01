"use client";

import { HrChart } from "@/entities/training-day";
import { DataField, Panel, PanelPart, STATS_CLASS } from "@/shared/ui";
import type { Insight } from "../model/types";
import { ZoneBars } from "./ZoneBars";
import { useT } from "@/shared/i18n";

/** Semua tentang detak: naik turunnya dengan bagian yang paling lama lewat zona santai, atau alasan detaknya tidak dinilai (FR-INS-07), lalu angkanya dan waktu di tiap zona yang mewarnai grafiknya. */
export function HeartPanel({ insight: { ride: { hr, zones }, assessment, marker, limitations } }: { insight: Insight }) {
  const t = useT();
  if (!hr && !zones && limitations.length === 0) return null;
  return (
    <Panel title={t("Detak jantung")}>
      {(hr || limitations.length > 0) && (
        <PanelPart>
          {hr && <HrChart hr={hr} target={assessment?.zoneTarget} marker={marker} isDetailed />}
          {marker && <p className="mt-3 max-w-prose text-base">{t("Menit {from} sampai {to}: di sini detakmu paling lama di atas zona santai.", marker)}</p>}
          {limitations.map((limit) => <p key={limit} className="not-first:mt-2 max-w-prose text-base text-muted">{limit}</p>)}
        </PanelPart>
      )}
      {hr && (hr.avgBpm !== null || hr.maxBpm !== null) && (
        <PanelPart>
          <div className={STATS_CLASS}>
            {hr.avgBpm !== null && <DataField label={t("Detak rata-rata")} value={hr.avgBpm} unit={t("bpm")} />}
            {hr.maxBpm !== null && <DataField label={t("Tertinggi")} value={hr.maxBpm} unit={t("bpm")} />}
          </div>
        </PanelPart>
      )}
      {zones && <PanelPart><ZoneBars zones={zones} target={assessment?.zoneTarget ?? null} /></PanelPart>}
    </Panel>
  );
}
