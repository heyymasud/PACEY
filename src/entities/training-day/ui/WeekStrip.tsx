"use client";

import { Check, Flag, X } from "lucide-react";
import Link from "next/link";
import { formatLongDay, formatWeekday } from "../lib/format";
import { weekDates } from "../lib/week-days";
import type { Session, WeekEvent } from "../model/types";
import { type T, useT } from "@/shared/i18n";

export type WeekDay = Pick<Session, "id" | "date" | "kind" | "status">;

const STATUS_WORDS: Record<Session["status"], string> = { selesai: "selesai", terlewat: "terlewat", terjadwal: "terjadwal", digeser: "terjadwal" };
/** "Selasa selesai": strip tanpa daftar harus menyebut tiap harinya sendiri. */
const describeDay = (t: T, { date, kind, status }: WeekDay) => `${formatLongDay(t, date)} ${t(kind === "istirahat" ? "istirahat" : STATUS_WORDS[status])}`;

/** Tanda di bawah tanggal: selesai, terlewat, event, atau titik untuk yang masih terjadwal. */
function Mark({ session, hasEvent }: { session?: WeekDay; hasEvent: boolean }) {
  if (hasEvent) return <Flag size={14} strokeWidth={2.6} className="text-mark" />;
  if (!session || session.kind === "istirahat") return null;
  if (session.status === "selesai") return <Check size={15} strokeWidth={3.4} className="text-mark" />;
  if (session.status === "terlewat") return <X size={14} strokeWidth={3} className="text-muted" />;
  return <span className="size-1.5 rounded-full bg-edge" />;
}

/** Minggu sekilas, Senin sampai Minggu. Dengan `href`, satu target sentuh besar yang membuka daftar lengkapnya. */
export function WeekStrip({ sessions, events = [], today, href, summary }: { sessions: WeekDay[]; events?: WeekEvent[]; today?: string; href?: string; summary: string }) {
  const t = useT();
  const anchor = today ?? sessions[0]?.date ?? events[0]?.date;
  if (!anchor) return null;
  const days = weekDates(anchor).map((date) => {
    const session = sessions.find((candidate) => candidate.date === date);
    const hasEvent = events.some((event) => event.date === date);
    const isToday = date === today;
    const isActive = hasEvent || (session !== undefined && session.kind !== "istirahat");
    return (
      <span key={date} className="flex min-w-0 flex-col items-center gap-1 type-day">
        <span className={isToday ? "font-bold" : "text-muted"}>{formatWeekday(t, date)}</span>
        <span className={`grid aspect-square w-full max-w-10 place-items-center rounded-full type-date ${isToday ? "bg-ink font-bold text-ground" : isActive ? "font-bold" : "text-muted"}`}>{Number(date.slice(-2))}</span>
        <span className="grid h-4 place-items-center"><Mark session={session} hasEvent={hasEvent} /></span>
      </span>
    );
  });
  const box = "grid grid-cols-7";
  if (!href) return <div role="img" aria-label={`${summary}: ${[...sessions.map((session) => describeDay(t, session)), ...events.map(({ date }) => `${formatLongDay(t, date)} ${t("event")}`)].join(", ")}`} className={box}>{days}</div>;
  return <Link href={href} aria-label={t("Minggu ini: {summary}. Lihat programnya", { summary })} className={`${box} -mx-2 rounded-card px-2 pt-2 transition-colors hover:bg-ink/5 active:bg-ink/10`}>{days}</Link>;
}
