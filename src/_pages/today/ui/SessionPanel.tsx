import type { ReactNode } from "react";
import { type Session, SESSION_LABELS, SessionFacts, type Today } from "@/entities/training-day";
import { sessionPath } from "@/shared/config";
import { ButtonLink, LABEL_CLASS } from "@/shared/ui";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <p className="mt-2 font-data text-4xl leading-tight font-bold">{title}</p>
      <p className="mt-2 max-w-prose text-lg">{children}</p>
    </>
  );
}

function SessionDetail({ session, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  return (
    <>
      <p className="mt-2 mb-5 font-data text-[min(3.5rem,14vw)] leading-none font-bold tracking-tight wrap-anywhere">{SESSION_LABELS[session.kind]}</p>
      <SessionFacts session={session} hrEstimated={hrEstimated} />
      {session.durationMin > 0 && <div className="mt-5"><ButtonLink href={sessionPath(session.id)}>Lihat rencana ride</ButtonLink></div>}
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
      {today.pause && <Message title="Program dijeda">Tidak ada sesi sampai kamu melanjutkan.</Message>}
      {!today.week && !today.pause && <Message title="Programmu sedang disusun">Buka lagi beberapa menit lagi.</Message>}
    </section>
  );
}
