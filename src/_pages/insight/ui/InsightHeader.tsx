import { Bike, Clock, type LucideIcon } from "lucide-react";
import { ASSESSMENT_LABELS, type Label } from "@/entities/assessment";
import { formatShortDate, SESSION_LABELS } from "@/entities/training-day";
import { formatTime } from "@/shared/lib";
import { TITLE_CLASS } from "@/shared/ui";
import { chartPct, factsText } from "../lib/texts";
import type { Insight } from "../model/types";

const TITLES: Record<Label, string> = { sesuai: "Sesuai rencana", sebagian: "Sebagian sesuai", belum_sesuai: "Belum sesuai" };

function pickTitle(assessment: Insight["assessment"]): { title: string; icon: LucideIcon } {
  if (!assessment) return { title: "Ride bebas", icon: Bike };
  if (assessment.soFar) return { title: `${assessment.riddenMin} dari ${assessment.planMin} menit sejauh ini`, icon: Clock };
  return { title: TITLES[assessment.label], icon: ASSESSMENT_LABELS[assessment.label].icon };
}

/** Hasil hari itu dibanding rencana, sebagai judul layar (FR-INS-02). */
export function InsightHeader({ insight }: { insight: Insight }) {
  const { assessment, dayRides, notes, date, startTime } = insight;
  const { title, icon: Icon } = pickTitle(assessment);
  return (
    <header>
      <div className="flex items-center gap-[min(.875rem,4vw)]">
        <span aria-hidden className="accent-fill grid size-[min(3.25rem,15vw)] shrink-0 place-items-center rounded-full"><Icon size={28} strokeWidth={2.75} /></span>
        <h1 className={`min-w-0 wrap-anywhere ${TITLE_CLASS}`}>{title}</h1>
      </div>
      <p className="mt-3 text-base">{assessment ? SESSION_LABELS[assessment.kind] : "Di luar program"}, {formatShortDate(date)}, {formatTime(startTime)}</p>
      {assessment && !assessment.soFar && <p className="text-base text-muted">{factsText(chartPct(insight) === null ? assessment : { ...assessment, zonePct: null }, dayRides)}</p>}
      {notes.map((note) => <p key={note} className="mt-2 max-w-prose text-base">{note}</p>)}
    </header>
  );
}
