"use client";

import { ChevronRight, Flag } from "lucide-react";
import Link from "next/link";
import { countdown, formatEventDate } from "@/entities/event";
import type { Today } from "@/entities/training-day";
import { eventPath } from "@/shared/config";
import { useT } from "@/shared/i18n";

/** Event terdekat; seluruh kartunya satu tautan. */
export function EventPanel({ event: { id, name, date, daysUntil, isPlanReady } }: { event: NonNullable<Today["event"]> }) {
  const t = useT();
  return (
    <Link href={eventPath(id)} className="group surface flex flex-wrap items-center gap-4 px-5 py-4 transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px">
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full well"><Flag size={22} /></span>
      <span className="min-w-[min(100%,10rem)] flex-1 wrap-anywhere">
        <span className="flex items-center justify-between gap-2 type-heading group-hover:underline">{name}<ChevronRight aria-hidden size={20} className="shrink-0 text-muted" /></span>
        <span className="mt-1 block text-lg">{isPlanReady ? t("{countdown}. Rencana hari H siap.", { countdown: countdown(t, daysUntil) }) : countdown(t, daysUntil)}</span>
        <span className="block text-base text-muted">{formatEventDate(t, date)}</span>
      </span>
    </Link>
  );
}
