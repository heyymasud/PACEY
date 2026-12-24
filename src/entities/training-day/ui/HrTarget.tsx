import { InfoTip } from "@/shared/ui";
import { formatHrRange } from "../lib/format";
import type { Session } from "../model/types";

/** Detak target beserta cara memakainya (FR-PRG-05). */
export function HrTarget({ session: { hrRange, zoneTarget, blocks }, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  if (!hrRange) return null;
  return (
    <div>
      <InfoTip label="Detak target" term={`Zona HR ${zoneTarget}`}>
        Jaga detak jantung di rentang ini{blocks.length > 0 ? " selama blok inti; sisanya santai" : ""}.{hrEstimated ? " Angkanya perkiraan dari usiamu sampai intervals.icu punya zonamu." : ""}
      </InfoTip>
      <p className="text-lg font-semibold">{formatHrRange(hrRange)} bpm</p>
    </div>
  );
}
