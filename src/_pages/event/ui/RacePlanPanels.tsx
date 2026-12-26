"use client";

import { type ReactNode, useState } from "react";
import { FuelTimeline, formatPortions } from "@/entities/fuel-item";
import { effortParts, formatHrRange, ZONE_NAMES } from "@/entities/training-day";
import { WeatherPanel, WeatherVerdict } from "@/entities/weather";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ButtonLink, ChoiceField, Columns, Panel } from "@/shared/ui";
import { describeCarbLoad } from "../lib/event-texts";
import type { PacePart, RacePlan } from "../model/types";

const PART_NAMES: Record<PacePart["part"], string> = { awal: "Awal", tengah: "Tengah", akhir: "Akhir" };

function PacePanel({ pacing, hrEstimated, safeFinish }: Pick<RacePlan, "pacing" | "hrEstimated"> & { safeFinish: boolean }) {
  const t = useT();
  return (
    <Panel title={t("Seberapa cepat")}>
      {safeFinish && <p className="mb-2 max-w-prose text-lg font-semibold">{t("Targetmu finish dengan aman: santai dari awal sampai akhir.")}</p>}
      <ol>
        {pacing.map(({ part, fromKm, toKm, zone, hr }) => (
          <li key={part} className="border-rule py-3 not-first:border-t first:pt-0">
            <p className="text-sm text-muted">{t(PART_NAMES[part])}, {t("km {from}–{to}", { from: fromKm, to: toKm })}</p>
            <p className="type-heading">{t("Zona {zone}", { zone })}, {t(ZONE_NAMES[zone - 1])?.toLowerCase()}{hr && <span className="ml-2 inline-block text-lg font-semibold">{t("{hrRange} bpm", { hrRange: formatHrRange(t, hr) })}</span>}</p>
            <p className="max-w-prose text-base">{effortParts(t, { durationMin: 0, blocks: [], zoneTarget: zone })[0]?.feel}</p>
          </li>
        ))}
      </ol>
      <p className="mt-1 max-w-prose text-base">{t("Di tanjakan detakmu wajar naik sebentar. Turunkan lagi begitu jalannya datar.")}{hrEstimated && pacing.some(({ hr }) => hr) && ` ${t("Angkanya perkiraan dari usiamu sampai intervals.icu punya zonamu.")}`}</p>
    </Panel>
  );
}

const GEAR = ["Helm", "Botol minum terisi", "Ban dalam cadangan, pompa, dan alat congkel ban", "Jam atau sensor detak yang sudah dicas", "Nomor peserta dan kartu identitas", "HP dan uang tunai"];

/** Centangnya hanya di layar ini, tidak disimpan. */
function GearPanel({ fueling }: Pick<RacePlan, "fueling">) {
  const t = useT();
  const [packed, setPacked] = useState<string[]>([]);
  const food = fueling.plan.carbs?.carry.map(({ name, portions }) => `${name}, ${formatPortions(t, portions)}`) ?? [];
  return (
    <Panel title={t("Barang bawaan")}>
      <ChoiceField legend={t("Barang bawaan")} hideLegend multiple help={t("Centangnya tidak disimpan setelah halaman ini ditutup.")} options={[...GEAR, ...food].map((item) => ({ value: item, label: item }))} value={packed} onChange={setPacked} />
      {fueling.plan.carbs && <div className="mt-4"><ButtonLink href={ROUTES.fuelStock}>{t("Atur stok fueling")}</ButtonLink></div>}
    </Panel>
  );
}

type RacePlanPanelsProps = { plan: RacePlan; estimateMin: number; stationsKm: number[]; safeFinish: boolean; /** Rute dan jalan menuju event, setelah semua yang dibutuhkan hari itu. */ children: ReactNode };

/** Rencana hari H, mulai 3 hari sebelumnya (FR-EVT-05, FR-EVT-07). */
export function RacePlanPanels({ plan: { pacing, hrEstimated, fueling, carbLoad, weather }, estimateMin, stationsKm, safeFinish, children }: RacePlanPanelsProps) {
  const t = useT();
  const { medical } = fueling.plan;
  return (
    <Columns
      start={<>
        <WeatherVerdict weather={weather} />
        <PacePanel pacing={pacing} hrEstimated={hrEstimated} safeFinish={safeFinish} />
        <Panel title={t("Makan dan minum hari H")}><div className="mt-3"><FuelTimeline fueling={fueling} durationMin={estimateMin} stationsKm={stationsKm} /></div></Panel>
      </>}
      end={<>
        {(carbLoad || medical) && <Panel title={t("Sehari sebelumnya")}><p className="max-w-prose text-base">{carbLoad ? describeCarbLoad(t, carbLoad) : t("Kamu mencatat kondisi medis di skrining, jadi PACEY tidak memberi angka makan dan minum. Tanyakan kebutuhanmu ke dokter atau ahli gizi.")}</p></Panel>}
        <WeatherPanel weather={weather} />
        <GearPanel fueling={fueling} />
        {children}
      </>}
    />
  );
}
