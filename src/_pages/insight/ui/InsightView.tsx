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
import { RideBike } from "./RideBike";
import { RideDetails } from "./RideDetails";
import { RideFeel } from "./RideFeel";
import { RideNumbers } from "./RideNumbers";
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
          <RideFeel insight={insight} onSaved={onSaved} />
          <CoachPanel insight={insight} />
        </>}
        end={<>
          <HeartPanel insight={insight} />
          <RideNumbers ride={ride} />
          {ride.zones && <ZoneBars zones={ride.zones} target={assessment?.zoneTarget ?? null} />}
          <RideBike insight={insight} onSaved={onSaved} />
          <ProgramImpact programChange={insight.programChange} nextSession={insight.nextSession} />
        </>}
      />
      <RideDetails insight={insight} />
      <ListGroup><ListRow icon={Activity} href={intervalsActivityUrl(insight.intervalsId)} label={t("Buka di intervals.icu")} detail={t("Data lengkap ride ini")} /></ListGroup>
    </>
  );
}

/** Satu ride: hasil dan alasannya, kata coach, lalu datanya (UF-04, brief insight-alasan.md). */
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
