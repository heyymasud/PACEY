"use client";

import { DataField, Panel, PanelPart } from "@/shared/ui";
import type { Insight } from "../model/types";
import { type T, useT } from "@/shared/i18n";

const decimal = (t: T, value: number) => value.toLocaleString(t.locale);

/** Angka ride dengan arti bebannya; yang tidak terekam tidak ditampilkan. Angka detak ada di kartu Detak jantung. */
export function RideNumbers({ ride: { km, minutes, kmh, load } }: Pick<Insight, "ride">) {
  const t = useT();
  return (
    <Panel title={t("Angka ride")}>
      <div className="grid grid-cols-2 justify-between gap-x-2 gap-y-4 min-[21rem]:grid-cols-[repeat(3,auto)]">
        {km !== null && <DataField label={t("Jarak")} value={decimal(t, km)} unit={t("km")} />}
        <DataField label={t("Waktu")} value={minutes} unit={t("menit")} />
        {kmh !== null && <DataField label={t("Kecepatan")} value={decimal(t, kmh)} unit={t("km/jam")} />}
      </div>
      <PanelPart>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <div className="min-w-16"><DataField label={t("Beban")} value={load} /></div>
          {load !== null && <p className="max-w-prose min-w-0 flex-1 basis-44 text-base text-muted">{t("Beban menggabungkan lama dan beratnya ride menurut detakmu. Makin besar, makin banyak yang perlu dipulihkan.")}</p>}
        </div>
      </PanelPart>
    </Panel>
  );
}
