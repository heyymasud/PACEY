"use client";

import { effortParts, HrTarget, type Session, zoneFill } from "@/entities/training-day";
import { Panel } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Panduan saat gowes tanpa melihat angka: rasa tiap bagian sesi, lalu detak targetnya. */
export function FeelPanel({ session, hrEstimated }: { session: Session; hrEstimated: boolean }) {
  const t = useT();
  const parts = effortParts(t, session);
  if (parts.length === 0) return null;
  return (
    <Panel title={t("Rasanya saat gowes")}>
      <ul className="flex flex-col gap-4">
        {parts.map(({ zone, zoneName, amount, feel }) => (
          <li key={amount} className="flex gap-3.5">
            <span aria-hidden className={`w-2 shrink-0 rounded-full forced-colors:bg-[CanvasText] ${zoneFill(zone)}`} />
            <div className="min-w-0 wrap-anywhere">
              <p className="text-lg font-bold">{t("{zoneName} (Zona {zone}), {amount}", { zoneName, zone, amount })}</p>
              <p className="max-w-prose text-base">{feel}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-prose text-base text-muted">{t("Terasa lebih berat dari ini? Pelankan")}{session.hrRange && t(", walau detaknya masih di rentang")}.</p>
      <div className="mt-3"><HrTarget session={session} hrEstimated={hrEstimated} /></div>
    </Panel>
  );
}
