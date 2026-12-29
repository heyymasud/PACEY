"use client";

import { DataField } from "@/shared/ui";
import type { Insight } from "../model/types";
import { type T, useT } from "@/shared/i18n";

const decimal = (t: T, value: number) => value.toLocaleString(t.locale);

/** Angka ride; yang tidak terekam tidak ditampilkan. Dua isi terlebar (kecepatan, detak rata-rata) sekolom supaya sebaris di 360 px. */
export function RideNumbers({ ride: { km, minutes, kmh, hr, load } }: Pick<Insight, "ride">) {
  const t = useT();
  return (
    <section aria-labelledby="judul-angka">
      <h2 id="judul-angka" className="mb-3 type-heading">{t("Angka ride")}</h2>
      <div className="grid grid-cols-2 justify-between gap-x-4 gap-y-5 min-[21rem]:grid-cols-[repeat(3,auto)]">
      {km !== null && <DataField label={t("Jarak")} value={decimal(t, km)} unit={t("km")} />}
      <DataField label={t("Waktu")} value={minutes} unit={t("menit")} />
      {kmh !== null && <DataField label={t("Kecepatan")} value={decimal(t, kmh)} unit={t("km/jam")} />}
      <DataField label={t("Beban")} value={load} emptyText={t("Belum ada")} />
      {hr && hr.maxBpm !== null && <DataField label={t("Tertinggi")} value={hr.maxBpm} unit={t("bpm")} />}
      {hr && hr.avgBpm !== null && <DataField label={t("Detak rata-rata")} value={hr.avgBpm} unit={t("bpm")} />}
      </div>
      {load !== null && <p className="mt-4 max-w-prose text-base text-muted">{t("Beban menggabungkan lama dan beratnya ride menurut detakmu. Makin besar, makin banyak yang perlu dipulihkan.")}</p>}
    </section>
  );
}
