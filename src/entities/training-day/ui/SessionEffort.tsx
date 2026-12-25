"use client";

import { describeEffort, effortParts, formatHrRange } from "../lib/format";
import type { Session } from "../model/types";
import { SessionDial } from "./SessionDial";
import { useT } from "@/shared/i18n";

/** Dial dan satu kalimat isinya; dipakai Hari ini, Sesi, dan hasil onboarding. `hasFeel`: tambah rasa bagian terberatnya. */
export function SessionEffort({ session, hrEstimated, hasFeel = false }: { session: Session; hrEstimated: boolean; hasFeel?: boolean }) {
  const t = useT();
  const [main] = effortParts(t, session);
  return (
    <>
      <SessionDial session={session} />
      <p className="text-center text-lg text-balance">
        <strong className="font-bold">{describeEffort(t, session)}</strong>
        {session.hrRange && <>, <span className="inline-block">{t("detak {hrRange}", { hrRange: formatHrRange(t, session.hrRange) })}</span>{hrEstimated && ` ${t("(perkiraan dari usia)")}`}</>}.
        {hasFeel && main && <span className="block text-base">{main.feel}</span>}
      </p>
    </>
  );
}
