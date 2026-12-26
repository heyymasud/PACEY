"use client";

import { ChevronRight, CircleCheck, Flag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { eventPath, sessionPath } from "@/shared/config";
import { SESSION_LABELS } from "../config/labels";
import { formatWeekday } from "../lib/format";
import type { Session, Week } from "../model/types";
import { useT } from "@/shared/i18n";
import { SessionBars } from "./SessionBars";

type RowProps = { date: string; isToday: boolean; isRest?: boolean; name: string; detail: string; mark: ReactNode; /** Tanpa tujuan = baris diam. */ href?: string };

/** Tanggal di kolom kiri selebar tetap, supaya awal nama sejajar di semua baris. */
function Row({ date, isToday, isRest = false, name, detail, mark, href }: RowProps) {
  const t = useT();
  const content = (
    <>
      <span className={`w-9 shrink-0 text-center ${isRest ? "text-muted" : ""}`}>
        <span className="block text-xs text-muted">{formatWeekday(t, date)}</span>
        <span className={`block text-xl leading-tight font-bold ${isToday ? "text-mark" : ""}`}>{Number(date.slice(-2))}</span>
      </span>
      <span className="min-w-0 flex-1 wrap-anywhere max-[18.5rem]:min-w-full">
        <span className={`block text-lg leading-tight ${isRest ? "font-medium text-muted" : "font-bold"}`}>{name}</span>
        <span className="mt-0.5 block text-sm text-muted">{isToday && <strong className="font-semibold text-mark">{t("Hari ini")}, </strong>}{detail}</span>
      </span>
      {mark}
    </>
  );
  const layout = "flex min-h-17 items-center gap-4 py-2.5 max-[18.5rem]:flex-wrap";
  return href ? <Link href={href} className={`group -mx-3 rounded-control px-3 transition-colors hover:bg-ink/5 active:bg-ink/10 ${layout}`}>{content}</Link> : <div className={layout}>{content}</div>;
}

function sessionRow(session: Session, isLinked: boolean): Pick<RowProps, "isRest" | "mark" | "href"> {
  if (session.kind === "istirahat") return { isRest: true, mark: null };
  const canOpen = isLinked && session.status !== "terlewat";
  return {
    href: canOpen ? sessionPath(session.id) : undefined,
    mark: (
      <>
        <span className="max-[18.5rem]:hidden"><SessionBars session={session} /></span>
        {session.status === "selesai" ? <CircleCheck aria-hidden size={22} strokeWidth={2.4} className="shrink-0 text-mark" /> : canOpen && <ChevronRight aria-hidden size={20} className="mx-px shrink-0 text-muted" />}
      </>
    ),
  };
}

/** Daftar hari minggu ini; dipakai Program dan hasil onboarding (FR-PRG-04, FR-ONB-10). */
export function WeekPlan({ week, today, linked = false }: { week: Week; today: string; linked?: boolean }) {
  const t = useT();
  const describe = ({ kind, status, durationMin }: Session) => [
    kind === "istirahat" ? t("Tidak ada sesi") : t("{durationMin} menit", { durationMin }),
    status === "selesai" && t("selesai"), status === "terlewat" && t("terlewat"),
  ].filter(Boolean).join(", ");
  const rows: (RowProps & { key: string })[] = [
    ...week.sessions.map((session) => ({ key: session.id, date: session.date, isToday: session.date === today, name: t(SESSION_LABELS[session.kind]), detail: describe(session), ...sessionRow(session, linked) })),
    ...week.events.map((event) => ({ key: `event-${event.id}`, date: event.date, isToday: event.date === today, name: event.name, detail: t("Event"), href: linked ? eventPath(event.id) : undefined, mark: <Flag aria-hidden size={20} className="shrink-0 text-mark" /> })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  return <ul>{rows.map(({ key, ...row }) => <li key={key} aria-current={row.isToday ? "date" : undefined} className="relative not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-13 not-first:before:border-t not-first:before:border-rule"><Row {...row} /></li>)}</ul>;
}
