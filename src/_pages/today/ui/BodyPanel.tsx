"use client";

import type { FreshnessLabel, Today } from "@/entities/training-day";
import { DataField } from "@/shared/ui";
import { uncheckedText } from "../lib/safety-texts";
import { type T, useT } from "@/shared/i18n";

const FRESHNESS_LABELS: Record<FreshnessLabel, string> = { segar: "Segar", seimbang: "Seimbang", sedikit_lelah: "Sedikit lelah", lelah: "Lelah" };

const formatSigned = (t: T, value: number) => new Intl.NumberFormat(t.locale, { signDisplay: "exceptZero" }).format(value);

/** Kondisi tubuh (FR-DSB-01). Data yang tidak ada ditulis, bukan 0, dan tanda yang belum bisa dicek disebut (EC-DAT-07). 34% = paling banyak dua kolom; bidang ketiga selebar baris. */
export function BodyPanel({ body: { sleepH, restingHr, form }, uncheckedSignals }: Pick<Today, "body" | "uncheckedSignals">) {
  const t = useT();
  const unchecked = uncheckedText(t, uncheckedSignals);
  return (
    <section aria-label={t("Kondisi tubuh")} className="well grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(7rem,34%)),1fr))] gap-x-6 gap-y-4 rounded-card px-5 py-4 [&>:nth-child(3)]:col-span-full">
      <DataField label={t("Tidur")} value={sleepH === null ? null : sleepH.toLocaleString(t.locale)} unit={t("jam")} />
      <DataField label={t("Detak istirahat")} value={restingHr} unit={t("bpm")} info={{ term: t("Resting HR"), text: t("Detak jantung saat istirahat. Naik beberapa hari bisa jadi tanda belum pulih.") }} />
      <DataField
        label={t("Kesegaran")}
        value={form && t(FRESHNESS_LABELS[form.label])}
        unit={form ? `${formatSigned(t, form.pct)}%` : undefined}
        info={{ term: t("Form (TSB)"), text: t("Selisih kebugaran dan kelelahan, dalam persen kebugaran. Minus sedang itu wajar saat rutin latihan.") }}
      />
      {unchecked && <p className="col-span-full border-t border-rule pt-3 text-base text-muted">{unchecked}</p>}
    </section>
  );
}
