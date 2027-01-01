"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { describeSession, formatLongDate, formatDayNumber, SESSION_LABELS, SessionBars } from "@/entities/training-day";
import { sessionPath } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

/** Dampak ke program dan sesi berikutnya. */
export function ProgramImpact({ programChange: change, nextSession: next }: Pick<Insight, "programChange" | "nextSession">) {
  const t = useT();
  return (
    <section aria-labelledby="judul-dampak">
      <h2 id="judul-dampak" className="mb-3 type-heading">{t("Dampak ke program")}</h2>
      <div className="surface overflow-hidden">
      <p className={`max-w-prose px-5 py-4 text-base ${change ? "" : "text-muted"}`}>{change ? t("Ride ini berat, jadi {session} di {longDate} diganti {session2}.", { session: describeSession(t, change.from), longDate: formatLongDate(t, change.date), session2: describeSession(t, change.to) }) : t("Jadwalmu tidak berubah.")}</p>
      {next && (
        <Link href={sessionPath(next.id)} className="group flex min-h-16 items-center gap-3 border-t border-rule px-5 py-3 transition-colors hover:bg-ink/5 focus-visible:-outline-offset-4 active:bg-ink/10">
          <span className="min-w-0 flex-1 wrap-anywhere"><strong className="block text-lg leading-tight">{t("Berikutnya: {nilai}", { nilai: t(SESSION_LABELS[next.kind]) })}</strong><span className="block text-sm text-muted">{t("{dayNumber}, {time}, {durationMin} menit", { dayNumber: formatDayNumber(t, next.date), time: formatTime(t, next.rideTime), durationMin: next.durationMin })}</span></span>
          <SessionBars session={next} />
          <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
        </Link>
      )}
      </div>
    </section>
  );
}
