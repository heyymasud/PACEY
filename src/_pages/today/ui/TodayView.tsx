"use client";

import { formatLongDate, useToday, WeekPlan } from "@/entities/training-day";
import { Button, StatusBanner } from "@/shared/ui";
import { BodyPanel } from "./BodyPanel";
import { Checkin } from "./Checkin";
import { LoadPanel } from "./LoadPanel";
import { RideList } from "./RideList";
import { SessionPanel } from "./SessionPanel";
import { SyncFooter } from "./SyncFooter";
import { TodayBanners } from "./TodayBanners";
import { TrendPanel } from "./TrendPanel";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="mt-6 flex flex-col gap-4">
      <div className="h-56 border border-rule bg-field" />
      <div className="h-24 border border-rule bg-field" />
      <div className="h-40 border border-rule bg-field" />
    </div>
  );
}

export function TodayView() {
  const { today, error, reload, retry } = useToday();
  if (!today) {
    if (!error) return <Skeleton />;
    return <div className="mt-6"><StatusBanner tone="galat" title="Belum bisa dibuka" action={<Button onClick={retry}>Coba lagi</Button>}>{error}</StatusBanner></div>;
  }
  const { week } = today;
  return (
    <>
      <p className="mt-2 text-lg text-muted">{formatLongDate(today.date)}</p>
      <div className="mt-6 flex flex-col gap-6">
        <TodayBanners today={today} onChanged={reload} />
        <div>
          {!today.locked && <SessionPanel today={today} />}
          <Checkin feeling={today.body.feeling} onSaved={reload} />
          <BodyPanel body={today.body} />
        </div>
        {week && (
          <div>
            <WeekPlan week={week} today={today.date} title="Minggu ini" />
            <LoadPanel load={week.load} />
          </div>
        )}
        <div>
          <TrendPanel trend={today.trend} />
          <RideList rides={today.rides} />
        </div>
        <SyncFooter connection={today.connection} lastSyncAt={today.lastSyncAt} onSynced={reload} />
      </div>
    </>
  );
}
