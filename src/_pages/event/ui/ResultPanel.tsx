"use client";

import { insightPath } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ButtonLink, Panel } from "@/shared/ui";
import { describeResult } from "../lib/event-texts";
import type { EventResult } from "../model/types";

/** Setelah event (FR-EVT-06). Tanpa ride: tanpa menghakimi. */
export function ResultPanel({ result, estimateMin, isMain }: { result: EventResult | null; estimateMin: number; isMain: boolean }) {
  const t = useT();
  if (!result) return <Panel title={t("Belum ada ride di tanggal itu")}><p className="max-w-prose text-base">{t("Hasilnya muncul di sini setelah ride-mu masuk dari intervals.icu.")}</p></Panel>;
  const { title, compare, pacing } = describeResult(t, result, estimateMin);
  return (
    <>
      <Panel title={t("Hasilnya")}>
      <p className="type-value wrap-anywhere">{title}</p>
      <p className="mt-1 max-w-prose text-base">{compare} {pacing}</p>
      {isMain && <p className="mt-3 max-w-prose text-base">{t("Minggu setelah event adalah minggu pemulihan: ride-nya ringan supaya badanmu pulih.")}</p>}
      </Panel>
      <ButtonLink href={insightPath(result.rideId)} variant="utama">{t("Lihat ulasan ride")}</ButtonLink>
    </>
  );
}
