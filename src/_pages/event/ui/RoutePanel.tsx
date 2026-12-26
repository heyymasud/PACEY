"use client";

import { useT } from "@/shared/i18n";
import { Panel } from "@/shared/ui";
import { describeClimb, PROFILE_CHART, profileLine } from "../lib/event-texts";
import type { Route } from "../model/types";

/** Profil tanjakan dari GPX (FR-EVT-08). Angkanya tertulis; garisnya pelengkap. */
export function RoutePanel({ route: { profile, climbs } }: { route: Route }) {
  const t = useT();
  const { points, low, high } = profileLine(profile);
  const path = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const number = (value: number) => value.toLocaleString(t.locale);
  return (
    <Panel title={t("Profil tanjakan")}>
      <div aria-hidden className="mt-3 h-28">
        <svg viewBox={`0 0 ${PROFILE_CHART.width} ${PROFILE_CHART.height}`} preserveAspectRatio="none" className="size-full overflow-visible text-mark">
          <polygon points={`0,${PROFILE_CHART.height} ${path} ${PROFILE_CHART.width},${PROFILE_CHART.height}`} fill="currentColor" fillOpacity={0.14} />
          <polyline points={path} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-sm text-muted"><span>{t("Km {km}", { km: 0 })}</span><span>{t("Km {km}", { km: number(profile.at(-1)?.km ?? 0) })}</span></div>
      <p className="mt-2 text-base">{t("Terendah {low} m, tertinggi {high} m.", { low: number(low), high: number(high) })}</p>
      {climbs.length === 0 ? <p className="mt-2 text-base">{t("Tidak ada tanjakan panjang.")}</p>
        : <ul className="mt-2">{climbs.map((climb) => <li key={climb.fromKm} className="border-rule py-2 text-base not-first:border-t">{describeClimb(t, climb)}</li>)}</ul>}
    </Panel>
  );
}
