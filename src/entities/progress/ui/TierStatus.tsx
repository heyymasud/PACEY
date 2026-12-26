"use client";

import { useT } from "@/shared/i18n";
import { TIER_NAMES } from "../config/tiers";
import { tierProgress } from "../lib/tier-progress";
import type { ProgressCard } from "../model/types";

/** Batang dan sisa XP ke tier berikutnya. */
export function TierStatus(props: Pick<ProgressCard, "tier" | "xp" | "thresholds">) {
  const t = useT();
  const progress = tierProgress(props);
  if (!progress) return <span className="block text-base">{t("Tier tertinggi. Totalmu {xp} XP.", { xp: props.xp.toLocaleString(t.locale) })}</span>;
  return (
    <>
      <span aria-hidden className="well block h-5 rounded-full p-0.5">{progress.percent > 0 && <span className="block h-full draw-in min-w-4 rounded-full accent-fill" style={{ width: `${progress.percent}%` }} />}</span>
      <span className="mt-2 block text-base">{t("{xp} XP lagi ke tier {tier}, {name}", { xp: progress.remaining.toLocaleString(t.locale), tier: props.tier + 1, name: t(TIER_NAMES[props.tier]) ?? "" })}</span>
    </>
  );
}
