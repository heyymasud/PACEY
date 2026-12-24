import { describeEffort, effortParts, formatHrRange } from "../lib/format";
import type { Session } from "../model/types";
import { SessionDial } from "./SessionDial";

/** Dial dan satu kalimat isinya; dipakai Hari ini, Sesi, dan hasil onboarding. `hasFeel`: tambah rasa bagian terberatnya. */
export function SessionEffort({ session, hrEstimated, hasFeel = false }: { session: Session; hrEstimated: boolean; hasFeel?: boolean }) {
  const [main] = effortParts(session);
  return (
    <>
      <SessionDial session={session} />
      <p className="text-center text-lg text-balance">
        <strong className="font-bold">{describeEffort(session)}</strong>
        {session.hrRange && <>, <span className="whitespace-nowrap">detak {formatHrRange(session.hrRange)}</span>{hrEstimated && " (perkiraan dari usia)"}</>}.
        {hasFeel && main && <span className="block text-base">{main.feel}</span>}
      </p>
    </>
  );
}
