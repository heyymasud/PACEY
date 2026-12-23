import { Bike } from "lucide-react";
import { ASSESSMENT_LABELS } from "@/entities/assessment";
import { SESSION_LABELS } from "@/entities/training-day";
import { LABEL_CLASS } from "@/shared/ui";
import { factsText, statusText } from "../lib/texts";
import type { Insight } from "../model/types";

const BIG = "flex items-center gap-3 font-data text-5xl leading-none font-bold wrap-anywhere";

function Verdict({ assessment, dayRides }: Pick<Insight, "assessment" | "dayRides">) {
  if (!assessment) return <p className={BIG}><Bike aria-hidden size={40} className="shrink-0" />Ride bebas</p>;
  if (assessment.soFar) {
    return <p className="font-data text-5xl leading-none font-bold">{assessment.riddenMin} dari {assessment.planMin}<span className="mt-1 block text-2xl font-semibold text-muted">menit sejauh ini</span></p>;
  }
  const { text, icon: Icon } = ASSESSMENT_LABELS[assessment.label];
  return (
    <>
      <p className={BIG}><Icon aria-hidden size={40} strokeWidth={2.5} className="shrink-0" />{text}</p>
      <p className="mt-2 text-lg text-muted">{factsText(assessment, dayRides)}</p>
    </>
  );
}

/** Bidang terbesar: hasil hari itu dibanding rencana, lalu catatan dan keterbatasan datanya (FR-INS-02, FR-INS-07). */
export function AssessmentPanel({ insight: { assessment, dayRides, text, notes, limitations, status } }: { insight: Insight }) {
  const waiting = statusText(status);
  return (
    <section aria-labelledby="judul-penilaian" className="border border-rule bg-field px-4 py-4">
      <h2 id="judul-penilaian" className={`mb-2 ${LABEL_CLASS}`}>{assessment ? `Rencana hari itu: ${SESSION_LABELS[assessment.kind]}` : "Di luar program"}</h2>
      <Verdict assessment={assessment} dayRides={dayRides} />
      <p className="mt-3 max-w-prose text-lg">{assessment?.soFar ? "Kalau masih ada waktu, sisanya boleh dilanjutkan hari ini. Kalau tidak, tidak apa-apa." : text.assessment}</p>
      {notes.map((note) => <p key={note} className="mt-2 max-w-prose text-lg">{note}</p>)}
      {limitations.length > 0 && <div className="mt-3 border-t border-rule pt-3">{limitations.map((limit) => <p key={limit} className="max-w-prose text-base text-muted not-first:mt-1">{limit}</p>)}</div>}
      {waiting && <p className="mt-3 border-t border-rule pt-3 text-base font-semibold">{waiting}</p>}
    </section>
  );
}
