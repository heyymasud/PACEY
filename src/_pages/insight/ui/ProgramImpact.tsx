import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { describeSession, formatLongDate, formatDayNumber, SESSION_LABELS, SessionBars } from "@/entities/training-day";
import { sessionPath } from "@/shared/config";
import { formatTime } from "@/shared/lib";
import type { Insight } from "../model/types";

/** Dampak ke program dan sesi berikutnya. */
export function ProgramImpact({ programChange: change, nextSession: next }: Pick<Insight, "programChange" | "nextSession">) {
  return (
    <section aria-labelledby="judul-dampak">
      <h2 id="judul-dampak" className="sr-only">Dampak ke program</h2>
      <p className={`max-w-prose text-base ${change ? "" : "text-muted"}`}>{change ? `Ride ini berat, jadi ${describeSession(change.from)} di ${formatLongDate(change.date)} diganti ${describeSession(change.to)}.` : "Jadwalmu tidak berubah."}</p>
      {next && (
        <Link href={sessionPath(next.id)} className="group mt-1 flex min-h-14 items-center gap-3">
          <span className="min-w-0 flex-1 wrap-anywhere"><strong className="block text-lg group-hover:underline">Berikutnya: {SESSION_LABELS[next.kind]}</strong><span className="block text-base text-muted">{formatDayNumber(next.date)}, {formatTime(next.rideTime)}, {next.durationMin} menit</span></span>
          <SessionBars session={next} />
          <ChevronRight aria-hidden size={22} className="shrink-0" />
        </Link>
      )}
    </section>
  );
}
