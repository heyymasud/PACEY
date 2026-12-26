"use client";

import { Activity } from "lucide-react";
import { useCallback, useState } from "react";
import { intervalsActivityUrl, ROUTES } from "@/shared/config";
import { formatLongDate, SESSION_LABELS } from "@/entities/training-day";
import { formatTime, useLoad } from "@/shared/lib";
import { Columns, ListGroup, ListRow, LoadFailure, PageHeader } from "@/shared/ui";
import { fetchInsight } from "../api/insight-api";
import type { Insight } from "../model/types";
import { CoachPanel } from "./CoachPanel";
import { HeartPanel } from "./HeartPanel";
import { InsightResult } from "./InsightResult";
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
      <InsightResult insight={insight} />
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
      <ListGroup><ListRow icon={Activity} href={intervalsActivityUrl(insight.intervalsId)} label={t("Buka di intervals.icu")} detail={t("Data lengkap ride ini")} /></ListGroup>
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
      <PageHeader
        back={ROUTES.progress} title={insight?.assessment ? t(SESSION_LABELS[insight.assessment.kind]) : t(insight ? "Ride bebas" : "Ride")}
        detail={insight && `${formatLongDate(t, insight.date)}, ${formatTime(t, insight.startTime)}`}
      />
      <div data-wide className="flex flex-col gap-8">
        {!insight && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Ride tidak ditemukan")} missingText={t("Ride ini mungkin sudah dihapus di intervals.icu.")} /> : <Skeleton />)}
        {insight && <InsightContent insight={insight} onSaved={setUpdated} />}
      </div>
    </>
  );
}
