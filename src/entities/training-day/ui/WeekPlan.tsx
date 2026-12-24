import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { sessionPath } from "@/shared/config";
import { Panel } from "@/shared/ui";
import { phaseLabel, SESSION_LABELS } from "../config/labels";
import { formatShortDate } from "../lib/format";
import type { Session, Week } from "../model/types";

const ROW_CLASS = "flex min-h-12 flex-wrap items-center gap-x-2 px-4 py-2";

function SessionRow({ date, kind, durationMin, status }: Session) {
  return (
    <>
      <span className="min-w-21 shrink-0">{formatShortDate(date)}</span>
      <span className="min-w-20 flex-1 font-data text-xl leading-tight font-semibold group-hover:underline">{SESSION_LABELS[kind]}</span>
      {status === "selesai" && <span className="inline-flex shrink-0 items-center gap-1"><Check aria-hidden size={20} />Selesai</span>}
      {status === "terlewat" && <span className="shrink-0 text-muted">Terlewat</span>}
      {durationMin > 0 && <span className="ml-auto shrink-0">{durationMin} menit</span>}
    </>
  );
}

/** Penjelasan minggu dan daftar sesinya; dipakai Hari ini dan hasil onboarding (FR-PRG-04, FR-ONB-10). */
export function WeekPlan({ week, today, title, linked = false }: { week: Week; today: string; title: string; linked?: boolean }) {
  return (
    <Panel title={title}>
      <p className="font-semibold">{phaseLabel(week)}</p>
      <p className="mt-1 max-w-prose text-lg">{week.explanation}</p>
      <ul className="-mx-4 mt-4 -mb-3 border-t border-rule">
        {week.sessions.map((session) => (
          <li key={session.id} aria-current={session.date === today ? "date" : undefined} className="border-rule not-first:border-t aria-[current=date]:bg-ink aria-[current=date]:text-ground aria-[current=date]:**:focus-visible:outline-ground">
            {linked && session.kind !== "istirahat" && session.status !== "terlewat"
              ? <Link href={sessionPath(session.id)} className={`group focus-visible:-outline-offset-4 ${ROW_CLASS}`}><SessionRow {...session} /><ChevronRight aria-hidden size={20} className="shrink-0" /></Link>
              : <div className={ROW_CLASS}><SessionRow {...session} /></div>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
