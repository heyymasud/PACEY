"use client";

import { DataField } from "@/shared/ui";
import type { Insight } from "../model/types";
import { type T, useT } from "@/shared/i18n";

const decimal = (t: T, value: number) => value.toLocaleString(t.locale);

/** Angka ride dalam satu cekungan; yang tidak terekam tidak ditampilkan. Dua isi terlebar (kecepatan, detak rata-rata) sekolom supaya sebaris di 360 px. */
export function RideNumbers({ ride: { km, minutes, kmh, hr, load } }: Pick<Insight, "ride">) {
  const t = useT();
  return (
    <section aria-label={t("Angka ride")} className="well grid grid-cols-2 justify-between gap-x-2 gap-y-4 min-[21rem]:grid-cols-[repeat(3,auto)] rounded-card p-4">
      {km !== null && <DataField label={t("Jarak")} value={decimal(t, km)} unit={t("km")} />}
      <DataField label={t("Waktu")} value={minutes} unit={t("menit")} />
      {kmh !== null && <DataField label={t("Kecepatan")} value={decimal(t, kmh)} unit={t("km/jam")} />}
      <DataField label={t("Beban")} value={load} emptyText={t("Belum ada")} />
      {hr && hr.maxBpm !== null && <DataField label={t("Tertinggi")} value={hr.maxBpm} unit={t("bpm")} />}
      {hr && hr.avgBpm !== null && <DataField label={t("Detak rata-rata")} value={hr.avgBpm} unit={t("bpm")} />}
    </section>
  );
}
