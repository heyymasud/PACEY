"use client";

import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { eventPath, sessionPath } from "@/shared/config";
import { phaseLabel, SESSION_LABELS } from "../config/labels";
import { formatDayNumber } from "../lib/format";
import type { Session, Week, WeekEvent } from "../model/types";
import { useT } from "@/shared/i18n";

const ROW_CLASS = "flex min-h-12 flex-wrap items-center gap-x-2 px-5 py-2";

/** Hari dan nama selebar tetap, supaya awal nama sesi sejajar di semua baris. */
function SessionRow({ session: { date, kind, durationMin, status }, isLink = false }: { session: Session; isLink?: boolean }) {
  const t = useT();
  return (
    <>
      <span className="w-15 shrink-0 whitespace-nowrap">{formatDayNumber(t, date)}</span>
      <span className="min-w-24 flex-1 text-lg leading-tight font-bold group-hover:underline">{t(SESSION_LABELS[kind])}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1">
        {status === "selesai" && <><Check aria-hidden size={20} /><span className="sr-only">{t("Selesai,")}{" "}</span></>}
        {status === "terlewat" ? <span className="text-muted">{t("Terlewat")}</span> : durationMin > 0 && t("{durationMin} menit", { durationMin })}
        {isLink && <ChevronRight aria-hidden size={20} className="ml-1" />}
      </span>
    </>
  );
}

function EventRow({ event: { date, name }, isLink }: { event: WeekEvent; isLink: boolean }) {
  const t = useT();
  return (
    <>
      <span className="w-15 shrink-0 whitespace-nowrap">{formatDayNumber(t, date)}</span>
      <span className="min-w-24 flex-1 text-lg leading-tight font-bold wrap-anywhere group-hover:underline">{name}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1">{t("Event")}{isLink && <ChevronRight aria-hidden size={20} className="ml-1" />}</span>
    </>
  );
}

const ITEM_CLASS = "border-rule not-first:border-t aria-[current=date]:picked aria-[current=date]:mx-2 aria-[current=date]:rounded-control aria-[current=date]:*:px-2.5";

/** Penjelasan minggu dan daftar sesinya, untuk di dalam kartu; dipakai Hari ini dan hasil onboarding (FR-PRG-04, FR-ONB-10). */
export function WeekPlan({ week, today, linked = false }: { week: Week; today: string; linked?: boolean }) {
  const t = useT();
  const days = [...week.sessions.map((session) => ({ date: session.date, session, event: null })), ...week.events.map((event) => ({ date: event.date, session: null, event }))].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <p className="font-semibold">{phaseLabel(t, week)}</p>
      <p className="mt-1 max-w-prose text-lg">{week.explanation}</p>
      <ul className="-mx-5 mt-4 -mb-4 border-t border-rule pb-2">
        {days.map(({ session, event }) => event ? (
          <li key={`event-${event.id}`} aria-current={event.date === today ? "date" : undefined} className={ITEM_CLASS}>
            {linked ? <Link href={eventPath(event.id)} className={`group focus-visible:-outline-offset-4 ${ROW_CLASS}`}><EventRow event={event} isLink /></Link> : <div className={ROW_CLASS}><EventRow event={event} isLink={false} /></div>}
          </li>
        ) : (
          <li key={session.id} aria-current={session.date === today ? "date" : undefined} className={ITEM_CLASS}>
            {linked && session.kind !== "istirahat" && session.status !== "terlewat"
              ? <Link href={sessionPath(session.id)} className={`group focus-visible:-outline-offset-4 ${ROW_CLASS}`}><SessionRow session={session} isLink /></Link>
              : <div className={`${ROW_CLASS} ${linked ? "pr-12" : ""}`}><SessionRow session={session} /></div>}
          </li>
        ))}
      </ul>
    </>
  );
}
