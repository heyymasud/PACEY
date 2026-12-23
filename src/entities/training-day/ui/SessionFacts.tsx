import { formatTime } from "@/shared/lib";
import { InfoTip, LABEL_CLASS } from "@/shared/ui";
import { formatBlocks, formatHrRange } from "../lib/format";
import type { Session } from "../model/types";

/** Durasi, rentang HR target, blok inti, dan alasan sesi (FR-PRG-05); dipakai Hari ini dan halaman sesi. */
export function SessionFacts({ session, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  const blocks = formatBlocks(session.blocks);
  return (
    <>
      {session.durationMin > 0 && (
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div>
            <p className={LABEL_CLASS}>Durasi</p>
            <p className="mt-1 font-data text-4xl font-semibold">{session.durationMin}<span className="ml-1 text-lg text-muted">menit</span></p>
          </div>
          {session.rideTime && (
            <div>
              <p className={LABEL_CLASS}>Jam</p>
              <p className="mt-1 font-data text-4xl font-semibold">{formatTime(session.rideTime)}</p>
            </div>
          )}
          {session.hrRange && (
            <div className="min-w-0">
              <InfoTip label="HR target" term={`Zona HR ${session.zoneTarget}`}>
                Jaga detak jantung di rentang ini{blocks ? " selama blok inti; sisanya santai" : ""}.{hrEstimated ? " Angkanya perkiraan dari usiamu sampai intervals.icu punya zonamu." : ""}
              </InfoTip>
              <p className="mt-1 font-data text-4xl font-semibold">{formatHrRange(session.hrRange)}<span className="ml-1 text-lg text-muted">bpm</span></p>
              {hrEstimated && <p className="text-base text-muted">Perkiraan dari usia</p>}
            </div>
          )}
        </div>
      )}
      {blocks && <p className="mt-4 text-lg font-semibold">Inti: {blocks}</p>}
      <p className="mt-4 max-w-prose text-lg">{session.explanation}</p>
    </>
  );
}
