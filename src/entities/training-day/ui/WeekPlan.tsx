import { Check } from "lucide-react";
import { Panel } from "@/shared/ui";
import { phaseLabel, SESSION_LABELS } from "../config/labels";
import { formatShortDate } from "../lib/format";
import type { Week } from "../model/types";

/** Penjelasan minggu dan daftar sesinya; dipakai Hari ini dan hasil onboarding (FR-PRG-04, FR-ONB-10). */
export function WeekPlan({ week, today, title }: { week: Week; today: string; title: string }) {
  return (
    <Panel title={title}>
      <p className="font-semibold">{phaseLabel(week)}</p>
      <p className="mt-1 max-w-prose text-lg">{week.explanation}</p>
      <ul className="-mx-4 mt-4 -mb-3 border-t border-rule">
        {week.sessions.map(({ id, date, kind, durationMin, status }) => (
          <li key={id} aria-current={date === today ? "date" : undefined} className="flex min-h-12 items-center gap-3 border-rule px-4 py-2 not-first:border-t aria-[current=date]:bg-ink aria-[current=date]:text-ground">
            <span className="w-24 shrink-0">{formatShortDate(date)}</span>
            <span className="min-w-0 flex-1 font-data text-xl font-semibold wrap-anywhere">{SESSION_LABELS[kind]}</span>
            {status === "selesai" && <Check role="img" aria-label="Selesai" size={20} className="shrink-0" />}
            {durationMin > 0 && <span className="shrink-0">{durationMin} menit</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
