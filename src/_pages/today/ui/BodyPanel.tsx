"use client";

import type { FreshnessLabel, Today } from "@/entities/training-day";
import { DataField } from "@/shared/ui";
import { uncheckedText } from "../lib/safety-texts";
import { type T, useT } from "@/shared/i18n";

const FRESHNESS_LABELS: Record<FreshnessLabel, string> = { segar: "Segar", seimbang: "Seimbang", sedikit_lelah: "Sedikit lelah", lelah: "Lelah" };

const formatSigned = (t: T, value: number) => new Intl.NumberFormat(t.locale, { signDisplay: "exceptZero" }).format(value);

/** Kondisi tubuh (FR-DSB-01). Data yang tidak ada ditulis, bukan 0, dan tanda yang belum bisa dicek disebut (EC-DAT-07). */
export function BodyPanel({ body: { sleepH, restingHr, form }, uncheckedSignals }: Pick<Today, "body" | "uncheckedSignals">) {
  const t = useT();
  const unchecked = uncheckedText(t, uncheckedSignals);
  return (
    <section aria-label={t("Kondisi tubuh")} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6.25rem),1fr))] min-[22rem]:grid-cols-[.6fr_1fr_1fr] gap-x-2 gap-y-4 [&>div+div]:border-l [&>div+div]:border-rule [&>div+div]:pl-2.5">
      <DataField label={t("Tidur")} value={sleepH === null ? null : sleepH.toLocaleString(t.locale)} unit={t("jam")} />
      <DataField label={t("Detak rehat")} value={restingHr} unit={t("bpm")} info={{ term: t("Resting HR"), text: t("Detak jantung saat istirahat. Naik beberapa hari bisa jadi tanda belum pulih.") }} />
      <DataField
        label={t("Kesegaran")}
        value={form && `${formatSigned(t, form.pct)}%`}
        unit={form ? t(FRESHNESS_LABELS[form.label]).toLowerCase() : undefined}
        info={{ term: t("Form (TSB)"), text: t("Selisih kebugaran dan kelelahan, dalam persen kebugaran. Minus sedang itu wajar saat rutin latihan.") }}
      />
      {unchecked && <p className="col-span-full text-sm text-muted">{unchecked}</p>}
    </section>
  );
}
