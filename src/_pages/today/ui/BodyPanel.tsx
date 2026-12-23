import type { FreshnessLabel, Today } from "@/entities/training-day";
import { DataField } from "@/shared/ui";

const FRESHNESS_LABELS: Record<FreshnessLabel, string> = { segar: "Segar", seimbang: "Seimbang", sedikit_lelah: "Sedikit lelah", lelah: "Lelah" };

const formatSigned = (value: number) => new Intl.NumberFormat("id-ID", { signDisplay: "exceptZero" }).format(value);

/** Kondisi tubuh dan slot cuaca (FR-DSB-01). Data yang tidak ada ditulis, bukan 0. 34% = paling banyak dua kolom, supaya empat bidang selalu genap. */
export function BodyPanel({ body: { sleepH, restingHr, form } }: { body: Today["body"] }) {
  return (
    <section aria-label="Kondisi tubuh" className="-mt-px grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(9rem,34%)),1fr))] pr-px pb-px">
      <DataField label="Tidur" value={sleepH === null ? null : sleepH.toLocaleString("id-ID")} unit="jam" />
      <DataField label="HR istirahat" value={restingHr} unit="bpm" info={{ term: "Resting HR", text: "Detak jantung saat istirahat. Naik beberapa hari bisa jadi tanda belum pulih." }} />
      <DataField
        label="Kesegaran"
        value={form && FRESHNESS_LABELS[form.label]}
        unit={form ? `${formatSigned(form.pct)}%` : undefined}
        info={{ term: "Form (TSB)", text: "Selisih kebugaran dan kelelahan, dalam persen kebugaran. Minus sedang itu wajar saat rutin latihan." }}
      />
      <DataField label="Cuaca" value={null} emptyText="Prakiraan menyusul" />
    </section>
  );
}
