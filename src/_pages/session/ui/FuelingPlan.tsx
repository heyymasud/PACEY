"use client";

import { Droplet } from "lucide-react";
import { formatGrams, FuelTimeline, type SessionFueling } from "@/entities/fuel-item";
import { sessionStockPath } from "@/shared/config";
import { ButtonLink, ICON_LINE_CLASS, ListRow, Panel, VALUE_CLASS, UNIT_CLASS } from "@/shared/ui";
import { CARRY_HEADING_ID, CarryRow } from "./CarryRow";
import { useT } from "@/shared/i18n";

type Carbs = NonNullable<SessionFueling["plan"]["carbs"]>;

function CarbTarget({ gPerHour, isMaximum, totalG, plannedG, trained }: Carbs) {
  const t = useT();
  return (
    <>
      <p className={VALUE_CLASS}>{t("{nilai}{gPerHour} g", { nilai: isMaximum ? `${t("Maks")} ` : "±", gPerHour })}{" "}<span className={UNIT_CLASS}>{t("karbo per jam")}</span></p>
      <p className="text-base text-muted">{plannedG > 0 ? t("Rencana ini berisi sekitar {grams} karbo.", { grams: formatGrams(t, plannedG) }) : t("Total sekitar {grams} karbo.", { grams: formatGrams(t, totalG) })}</p>
      {trained === "berlaku" && <p className="mt-2 max-w-prose text-base"><strong>{t("Level Terlatih.")}</strong>{" "}{t("Ini batas atas, bukan target. Kurangi kalau perutmu tidak nyaman.")}</p>}
      {trained === "tanpa_fruktosa" && <p className="mt-2 max-w-prose text-base">{t("Level Terlatih, tetapi batasnya tetap 60 g per jam: makanan yang kamu pilih belum jelas mengandung fruktosa. Tambahkan pisang, gula aren, atau madu.")}</p>}
    </>
  );
}

/** Air putih selalu ada di daftar, apa pun stoknya (BR-FUE-09). */
function CarryPanel({ plan: { carbs, medical }, sessionId, onSwapped }: { plan: SessionFueling["plan"]; sessionId: string; onSwapped: () => Promise<boolean> }) {
  const t = useT();
  const carry = carbs?.carry ?? [];
  return (
    <section aria-labelledby={CARRY_HEADING_ID}>
      <h2 id={CARRY_HEADING_ID} tabIndex={-1} className="mb-3 type-heading outline-none">{t("Bawa")}</h2>
      <div className="surface px-5 py-4">
      {carbs && carry.length === 0 && <p className="max-w-prose text-base">{t("Belum ada item yang cocok dengan alergi atau pantanganmu. Tambahkan makananmu sendiri di stok fueling.")}</p>}
      {carry.length > 0 && carbs?.usesDefaults && <p className="mb-2 text-base">{t("Ini contoh dari daftar bawaan. Isi stokmu supaya sesuai dengan yang ada di rumah.")}</p>}
      <ul className={`-mx-5 -mt-2 ${carbs ? "border-b border-rule" : "-mb-2"}`}>
        <li className={ICON_LINE_CLASS}><ListRow icon={Droplet} label={t("Air putih")} detail={medical ? t("Selalu bawa. Jumlahnya ikuti saran dokter.") : t("Selalu bawa 1 botol, isi ulang di jalan kalau habis")} /></li>
        {carry.map((item) => <CarryRow key={item.itemId} item={item} onSwapped={onSwapped} />)}
      </ul>
      {carbs && <div className="mt-3 mb-1"><ButtonLink href={sessionStockPath(sessionId)}>{t("Atur stok fueling")}</ButtonLink></div>}
      </div>
    </section>
  );
}

type FuelingPlanProps = { sessionId: string; fueling: SessionFueling; durationMin: number; onSwapped: () => Promise<boolean> };

/** Kartu Sebelum ride: jadwal makan dan minum, lalu yang dibawa (FR-PRG-05, FR-FUE-01/02). */
export function FuelingPlan({ sessionId, fueling, durationMin, onSwapped }: FuelingPlanProps) {
  const t = useT();
  const { carbs, medical } = fueling.plan;
  return (
    <>
      <Panel title={t("Makan & minum")}>
        {carbs && <CarbTarget {...carbs} />}
        {!carbs && !medical && <p className="text-base">{t("Sesi ini cukup minum, tidak perlu makan di jalan.")}</p>}
        {medical && <p className="max-w-prose text-base">{t("Kamu mencatat kondisi medis di skrining, jadi PACEY tidak memberi angka makan dan minum. Tanyakan kebutuhanmu ke dokter atau ahli gizi.")}</p>}
        <div className="mt-5"><FuelTimeline fueling={fueling} durationMin={durationMin} /></div>
      </Panel>
      <CarryPanel sessionId={sessionId} plan={fueling.plan} onSwapped={onSwapped} />
    </>
  );
}
