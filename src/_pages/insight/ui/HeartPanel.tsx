"use client";

import { HrChart } from "@/entities/training-day";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

/** Naik turunnya detak dengan bagian yang paling lama lewat zona santai, atau alasan detaknya tidak dinilai (FR-INS-07). */
export function HeartPanel({ insight: { ride, assessment, marker, limitations } }: { insight: Insight }) {
  const t = useT();
  if (!ride.hr && limitations.length === 0) return null;
  return (
    <section aria-labelledby="judul-detak">
      <h2 id="judul-detak" className="mb-3 type-heading">{t("Detak jantung")}</h2>
      <div className="surface p-5">
        {ride.hr && <HrChart hr={ride.hr} target={assessment?.zoneTarget} marker={marker} isDetailed />}
        {marker && <p className="mt-3 max-w-prose text-base">{t("Menit {from} sampai {to}: di sini detakmu paling lama di atas zona santai.", marker)}</p>}
        {limitations.map((limit) => <p key={limit} className="not-first:mt-2 max-w-prose text-base text-muted">{limit}</p>)}
      </div>
    </section>
  );
}
