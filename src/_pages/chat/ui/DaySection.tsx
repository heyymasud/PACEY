"use client";

import type { ReactNode } from "react";
import { dayLabel } from "@/entities/training-day";
import { useT } from "@/shared/i18n";

/** Pesan satu hari; nama harinya menempel di bawah kepala selama harinya dibaca, kecuali teksnya terlalu besar. */
export function DaySection({ day, children }: { day: string; children: ReactNode }) {
  const t = useT();
  return (
    <section>
      <h2 className="z-5 mx-auto mb-3.5 w-fit rounded-full border border-rule bg-field px-4 py-1.5 text-sm font-bold min-[19.5rem]:sticky min-[19.5rem]:top-[calc(3.875rem+max(1.125rem,env(safe-area-inset-top)))]"><time dateTime={day}>{dayLabel(t, day, new Date())}</time></h2>
      <ol className="flex flex-col gap-3.5">{children}</ol>
    </section>
  );
}
