"use client";

import { ChevronRight, Flag } from "lucide-react";
import Link from "next/link";
import { countdown, describeCourse, formatEventDate } from "@/entities/event";
import type { Today } from "@/entities/training-day";
import { eventPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ListRow } from "@/shared/ui";

/** Event terdekat dengan hitung mundurnya; daftar lengkap satu ketukan lagi. */
export function NextEvent({ event }: { event: Today["event"] }) {
  const t = useT();
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="type-heading">{t("Menuju event")}</h2>
        {event && <Link href={ROUTES.events} className="-my-3 inline-flex min-h-11 items-center text-base font-semibold text-mark hover:underline">{t("Semua event")}</Link>}
      </div>
      <div className="surface overflow-hidden">
        {!event ? <ListRow icon={Flag} href={ROUTES.events} label={t("Belum ada event")} detail={t("Tambah gran fondo, fun ride, atau lomba")} /> : (
          <Link href={eventPath(event.id)} className="flex flex-wrap items-center gap-4 p-5 transition-colors hover:bg-ink/5 focus-visible:-outline-offset-4 active:bg-ink/10">
            {event.daysUntil > 1 && <span aria-hidden className="border-r border-rule pr-4 text-center"><span className="block type-value">{event.daysUntil}</span><span className="block text-sm text-muted">{t("hari lagi")}</span></span>}
            <span className="min-w-[min(100%,9rem)] flex-1 wrap-anywhere">
              <span className="block text-lg leading-tight font-bold">{event.name}</span>
              <span className="mt-1 block text-sm text-muted">{describeCourse(t, event)}</span>
              <span className="block text-sm text-muted">{formatEventDate(t, event.date)}<span className={event.daysUntil > 1 ? "sr-only" : ""}>, {countdown(t, event.daysUntil).toLowerCase()}</span></span>
              {event.isPlanReady && <span className="mt-1 block text-sm font-semibold text-mark">{t("Rencana hari H siap")}</span>}
            </span>
            <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
          </Link>
        )}
      </div>
    </section>
  );
}
