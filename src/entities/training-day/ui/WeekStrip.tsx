"use client";

import { Check, Flag, X } from "lucide-react";
import { formatLongDay, formatWeekday } from "../lib/format";
import type { Session, WeekEvent } from "../model/types";
import { type T, useT } from "@/shared/i18n";

type DayProps = Pick<Session, "kind" | "status"> & { isToday: boolean };

function Day({ kind, status, isToday }: DayProps) {
  const isRest = kind === "istirahat";
  const ring = isToday ? "border-3 border-mark" : isRest ? "" : "border-2 border-edge";
  if (status === "selesai") return <span className={`accent-fill grid aspect-square w-full max-w-8.5 place-items-center rounded-full ${isToday ? "outline-3 outline-offset-2 outline-mark" : ""}`}><Check size={18} strokeWidth={3} /></span>;
  return (
    <span className={`grid aspect-square w-full max-w-8.5 place-items-center rounded-full ${ring}`}>
      {status === "terlewat" && <X size={16} className="text-muted" />}
      {isRest && <span className="rounded-full border-4 border-edge" />}
    </span>
  );
}

const EventDay = ({ isToday }: { isToday: boolean }) => <span className={`grid aspect-square w-full max-w-8.5 place-items-center rounded-full ${isToday ? "border-3 border-mark" : "border-2 border-edge"}`}><Flag size={16} /></span>;

export type WeekDay = Pick<Session, "id" | "date" | "kind" | "status">;

const STATUS_WORDS: Record<Session["status"], string> = { selesai: "selesai", terlewat: "terlewat", terjadwal: "terjadwal", digeser: "terjadwal" };
/** "Selasa selesai": strip tanpa daftar harus menyebut tiap harinya sendiri. */
const describeDay = (t: T, { date, kind, status }: WeekDay) => `${formatLongDay(t, date)} ${t(kind === "istirahat" ? "istirahat" : STATUS_WORDS[status])}`;

const BOX = "glass grid auto-cols-fr grid-flow-col px-2 py-2.5";

/** Minggu sekilas. Dengan `href`, satu target sentuh besar yang membuka daftar lengkapnya. */
export function WeekStrip({ sessions, events = [], today, href, onOpen, summary }: { sessions: WeekDay[]; events?: WeekEvent[]; today?: string; href?: string; /** Sebelum menggulir ke `href`, misalnya membuka lipatannya. */ onOpen?: () => void; summary: string }) {
  const t = useT();
  const entries = [...sessions.map(({ id, date, kind, status }) => ({ id, date, circle: <Day kind={kind} status={status} isToday={date === today} /> })), ...events.map(({ id, date }) => ({ id: `event-${id}`, date, circle: <EventDay isToday={date === today} /> }))];
  const days = entries.toSorted((a, b) => a.date.localeCompare(b.date)).map(({ id, date, circle }) => (
    <span key={id} className={`flex min-w-0 flex-col items-center gap-2 px-0.5 type-day ${date === today ? "font-extrabold" : "font-medium"}`}>
      {formatWeekday(t, date)}
      {circle}
    </span>
  ));
  if (!href) return <div role="img" aria-label={`${summary}: ${[...sessions.map((session) => describeDay(t, session)), ...events.map(({ date }) => `${formatLongDay(t, date)} ${t("event")}`)].join(", ")}`} className={BOX}>{days}</div>;
  return <a href={href} onClick={onOpen} aria-label={t("Minggu ini: {summary}. Lihat rencananya", { summary })} className={`${BOX} transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px motion-reduce:hover:underline`}>{days}</a>;
}
