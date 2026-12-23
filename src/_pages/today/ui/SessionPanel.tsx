import type { ReactNode } from "react";
import { formatBlocks, formatHrRange, type Session, SESSION_LABELS, type Today } from "@/entities/training-day";
import { InfoTip, LABEL_CLASS } from "@/shared/ui";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <p className="mt-2 font-data text-4xl leading-tight font-bold">{title}</p>
      <p className="mt-2 max-w-prose text-lg">{children}</p>
    </>
  );
}

function SessionDetail({ session, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  const blocks = formatBlocks(session.blocks);
  return (
    <>
      <p className="mt-2 font-data text-[min(3.5rem,14vw)] leading-none font-bold tracking-tight wrap-anywhere">{SESSION_LABELS[session.kind]}</p>
      {session.durationMin > 0 && (
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
          <div>
            <p className={LABEL_CLASS}>Durasi</p>
            <p className="mt-1 font-data text-4xl font-semibold">{session.durationMin}<span className="ml-1 text-lg text-muted">menit</span></p>
          </div>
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

/** Bidang terbesar: jawaban "hari ini ngapain?" (FR-DSB-01). */
export function SessionPanel({ today }: { today: Today }) {
  const session = today.week?.sessions.find(({ date }) => date === today.date);
  const hasNext = today.week?.sessions.some(({ date }) => date > today.date);
  return (
    <section className="border border-rule bg-field px-4 pt-4 pb-5">
      <h2 className={LABEL_CLASS}>Sesi hari ini</h2>
      {session && <SessionDetail session={session} hrEstimated={today.hrEstimated} />}
      {!session && today.week && <Message title="Tidak ada sesi">{hasNext ? "Sesi berikutnya ada di daftar minggu ini." : "Program minggu depan disusun Minggu malam."}</Message>}
      {!today.week && <Message title="Programmu sedang disusun">Buka lagi beberapa menit lagi.</Message>}
    </section>
  );
}
