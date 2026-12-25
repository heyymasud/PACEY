"use client";

import { InfoTip } from "@/shared/ui";
import { formatHrRange } from "../lib/format";
import type { Session } from "../model/types";
import { useT } from "@/shared/i18n";

/** Detak target beserta cara memakainya (FR-PRG-05). */
export function HrTarget({ session: { hrRange, zoneTarget, blocks }, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  const t = useT();
  if (!hrRange) return null;
  return (
    <div>
      <InfoTip label={t("Detak target")} term={t("Zona HR {zoneTarget}", { zoneTarget })}>
        {t("Jaga detak jantung di rentang ini{nilai}.{nilai2}", { nilai: blocks.length > 0 ? ` ${t("selama blok inti; sisanya santai")}` : "", nilai2: hrEstimated ? ` ${t("Angkanya perkiraan dari usiamu sampai intervals.icu punya zonamu.")}` : "" })}
      </InfoTip>
      <p className="text-lg font-semibold">{t("{hrRange} bpm", { hrRange: formatHrRange(t, hrRange) })}</p>
    </div>
  );
}
