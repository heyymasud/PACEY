"use client";

import { formatEventDate } from "@/entities/event";
import { useT } from "@/shared/i18n";
import { Panel } from "@/shared/ui";
import { currentStage, STAGE_TEXTS } from "../lib/event-texts";
import type { RoadStage } from "../model/types";

/** Tahap latihan sampai hari H (FR-EVT-03, FR-EVT-04). null = event latihan. */
export function RoadPanel({ road, today }: { road: RoadStage[] | null; today: string }) {
  const t = useT();
  const current = road && currentStage(road, today);
  return (
    <Panel title={t("Jalan menuju event")}>
      {!road ? <p className="max-w-prose text-base">{t("Event latihan: dua hari sebelumnya dibuat ringan, lalu sehari pemulihan.")}</p> : (
        <ol>
          {road.map(({ stage, date }) => {
            const { name, meaning } = STAGE_TEXTS[stage];
            const isCurrent = stage === current?.stage;
            return (
              <li key={stage} aria-current={isCurrent ? "step" : undefined} className="group relative flex gap-3.5 pb-5 last:pb-0">
                <span aria-hidden className="absolute top-6 bottom-0 left-2.5 w-0.5 -translate-x-1/2 bg-edge group-last:hidden forced-colors:bg-[CanvasText]" />
                <span aria-hidden className={`relative mt-1 size-5 shrink-0 rounded-full ${isCurrent ? "accent-fill" : "border-2 border-edge"}`} />
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <p className="text-lg font-bold">{t(name)}{isCurrent && `, ${t("sekarang")}`}</p>
                  {stage !== "latihan" && <p className="text-base">{stage === "event" ? formatEventDate(t, date) : t("Mulai {date}", { date: formatEventDate(t, date) })}</p>}
                  <p className="max-w-prose text-base text-muted">{t(meaning)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
