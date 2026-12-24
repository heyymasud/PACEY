import { DataField } from "@/shared/ui";
import type { Insight } from "../model/types";

const decimal = (value: number) => value.toLocaleString("id-ID");

/** Angka ride dalam satu cekungan; yang tidak terekam tidak ditampilkan. Dua isi terlebar (kecepatan, detak rata-rata) sekolom supaya sebaris di 360 px. */
export function RideNumbers({ ride: { km, minutes, kmh, hr, load } }: Pick<Insight, "ride">) {
  return (
    <section aria-label="Angka ride" className="well grid grid-cols-2 justify-between gap-x-2 gap-y-4 min-[21rem]:grid-cols-[repeat(3,auto)] rounded-card p-4">
      {km !== null && <DataField label="Jarak" value={decimal(km)} unit="km" />}
      <DataField label="Waktu" value={minutes} unit="menit" />
      {kmh !== null && <DataField label="Kecepatan" value={decimal(kmh)} unit="km/jam" />}
      <DataField label="Beban" value={load} emptyText="Belum ada" />
      {hr && hr.maxBpm !== null && <DataField label="Tertinggi" value={hr.maxBpm} unit="bpm" />}
      {hr && hr.avgBpm !== null && <DataField label="Detak rata-rata" value={hr.avgBpm} unit="bpm" />}
    </section>
  );
}
