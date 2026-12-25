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
      <h2 id="judul-dampak" className="sr-only">{t("Dampak ke program")}</h2>
      <p className={`max-w-prose text-base ${change ? "" : "text-muted"}`}>{change ? t("Ride ini berat, jadi {session} di {longDate} diganti {session2}.", { session: describeSession(t, change.from), longDate: formatLongDate(t, change.date), session2: describeSession(t, change.to) }) : t("Jadwalmu tidak berubah.")}</p>
      {next && (
        <Link href={sessionPath(next.id)} className="group mt-1 flex min-h-14 items-center gap-3">
          <span className="min-w-0 flex-1 wrap-anywhere"><strong className="block text-lg group-hover:underline">{t("Berikutnya: {nilai}", { nilai: t(SESSION_LABELS[next.kind]) })}</strong><span className="block text-base text-muted">{t("{dayNumber}, {time}, {durationMin} menit", { dayNumber: formatDayNumber(t, next.date), time: formatTime(t, next.rideTime), durationMin: next.durationMin })}</span></span>
          <SessionBars session={next} />
          <ChevronRight aria-hidden size={22} className="shrink-0" />
        </Link>
      )}
    </section>
  );
}
