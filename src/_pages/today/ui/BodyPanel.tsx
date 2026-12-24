import type { FreshnessLabel, Today } from "@/entities/training-day";
import { DataField } from "@/shared/ui";
import { uncheckedText } from "../lib/safety-texts";

const FRESHNESS_LABELS: Record<FreshnessLabel, string> = { segar: "Segar", seimbang: "Seimbang", sedikit_lelah: "Sedikit lelah", lelah: "Lelah" };

const formatSigned = (value: number) => new Intl.NumberFormat("id-ID", { signDisplay: "exceptZero" }).format(value);

/** Kondisi tubuh (FR-DSB-01). Data yang tidak ada ditulis, bukan 0, dan tanda yang belum bisa dicek disebut (EC-DAT-07). 34% = paling banyak dua kolom; bidang ketiga selebar baris. */
export function BodyPanel({ body: { sleepH, restingHr, form }, uncheckedSignals }: Pick<Today, "body" | "uncheckedSignals">) {
  const unchecked = uncheckedText(uncheckedSignals);
  return (
    <section aria-label="Kondisi tubuh" className="well grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(7rem,34%)),1fr))] gap-x-6 gap-y-4 rounded-card px-5 py-4 [&>:nth-child(3)]:col-span-full">
      <DataField label="Tidur" value={sleepH === null ? null : sleepH.toLocaleString("id-ID")} unit="jam" />
      <DataField label="Detak istirahat" value={restingHr} unit="bpm" info={{ term: "Resting HR", text: "Detak jantung saat istirahat. Naik beberapa hari bisa jadi tanda belum pulih." }} />
      <DataField
        label="Kesegaran"
        value={form && FRESHNESS_LABELS[form.label]}
        unit={form ? `${formatSigned(form.pct)}%` : undefined}
        info={{ term: "Form (TSB)", text: "Selisih kebugaran dan kelelahan, dalam persen kebugaran. Minus sedang itu wajar saat rutin latihan." }}
      />
      {unchecked && <p className="col-span-full border-t border-rule pt-3 text-base text-muted">{unchecked}</p>}
    </section>
  );
}
