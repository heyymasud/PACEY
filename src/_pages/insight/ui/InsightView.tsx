"use client";

import { ExternalLink } from "lucide-react";
import { useCallback, useState } from "react";
import { intervalsActivityUrl, ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { BackLink, Columns, LINK_CLASS, LoadFailure, TITLE_CLASS } from "@/shared/ui";
import { fetchInsight } from "../api/insight-api";
import type { Insight } from "../model/types";
import { CoachPanel } from "./CoachPanel";
import { HeartPanel } from "./HeartPanel";
import { InsightHeader } from "./InsightHeader";
import { ProgramImpact } from "./ProgramImpact";
import { RideDetails } from "./RideDetails";
import { RideNumbers } from "./RideNumbers";
import { RpeChoice } from "./RpeChoice";
import { ZoneBars } from "./ZoneBars";
import { useT } from "@/shared/i18n";

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")}>
      <Columns start={<><div className="h-52 surface" /><div className="h-28 surface" /></>} end={<div className="h-40 surface" />} />
    </div>
  );
}

function InsightContent({ insight, onSaved }: { insight: Insight; onSaved: (updated: Insight) => void }) {
  const t = useT();
  const { ride, assessment } = insight;
  return (
    <>
      <InsightHeader insight={insight} />
      <Columns
        start={<>
          <HeartPanel insight={insight} />
          <RideNumbers ride={ride} />
          {ride.zoneMin && <ZoneBars zoneMin={ride.zoneMin} target={assessment?.zoneTarget ?? null} />}
          <RpeChoice insight={insight} onSaved={onSaved} />
        </>}
        end={<>
          <CoachPanel insight={insight} />
          <ProgramImpact programChange={insight.programChange} nextSession={insight.nextSession} />
          <RideDetails insight={insight} />
        </>}
      />
      <a href={intervalsActivityUrl(insight.intervalsId)} target="_blank" rel="noreferrer" className={`${LINK_CLASS} gap-1.5 self-start text-base`}>{t("Buka di intervals.icu")}<ExternalLink aria-hidden size={18} /></a>
    </>
  );
}

/** Satu ride: sesuai rencana atau tidak, dan satu hal yang diperbaiki (UF-04). */
export function InsightView({ rideId }: { rideId: string }) {
  const t = useT();
  const { data, error, retry } = useLoad(useCallback(() => fetchInsight(rideId), [rideId]));
  /** Isi terbaru setelah rasa ride disimpan. */
  const [updated, setUpdated] = useState<Insight | null>(null);
  const insight = updated ?? data;
  return (
    <>
      <BackLink href={ROUTES.home}>{t("Hari ini")}</BackLink>
      {!insight && <h1 className={`mt-4 ${TITLE_CLASS}`}>{t("Ride")}</h1>}
      <div data-wide className="mt-4 flex flex-col gap-7">
        {!insight && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Ride tidak ditemukan")} missingText={t("Ride ini mungkin sudah dihapus di intervals.icu.")} /> : <Skeleton />)}
        {insight && <InsightContent insight={insight} onSaved={setUpdated} />}
      </div>
    </>
  );
}
