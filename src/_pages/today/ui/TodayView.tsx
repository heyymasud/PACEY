"use client";

import { useState } from "react";
import { formatLongDate, useToday, WeekPlan } from "@/entities/training-day";
import { WeatherPanel } from "@/entities/weather";
import { WeatherDecision, ZoneDecision } from "@/features/decide-card";
import { LoadError, StaleNotice } from "@/shared/ui";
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
  const { today, error, stale, reload, refresh, retry } = useToday();
  const [notice, setNotice] = useState("");
  const [hasReported, setReported] = useState(false);
  if (!today) {
    if (!error) return <Skeleton />;
    return <div className="mt-6"><LoadError message={error} onRetry={retry} /></div>;
  }
  const { week, weatherCard, zoneCard } = today;
  /** Laporan yang sudah tersimpan mengunci layar tanpa menunggu muat ulang. */
  const locked = hasReported ? "bendera_merah" : today.locked;
  const isLockPending = hasReported && today.locked !== "bendera_merah";
  /** Tombol yang ditekan hilang bersama banner atau kartunya: umumkan hasilnya, lalu fokus ke judul. */
  async function showChange(message: string) {
    setNotice(message);
    setReported(false);
    if (await refresh()) document.querySelector("h1")?.focus(); // gagal: StaleNotice yang memberi tahu dan mengambil fokus
  }
  async function reportRedFlag() {
    setReported(true);
    setNotice("");
    await refresh();
  }
  async function saveBody() {
    await reload();
    setNotice(""); // kabar lama bisa bertentangan dengan sesi yang baru dinilai
  }
  return (
    <>
      <p className="mt-2 text-lg text-muted">{formatLongDate(today.date)}</p>
      <p role="status" className={notice ? "mt-4 border-2 border-ink bg-field px-4 py-3 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {stale > 0 && !isLockPending && <div className="mt-4"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div className="mt-6 flex flex-col gap-6">
        <TodayBanners today={today} hasReported={hasReported} onChanged={showChange} />
        {weatherCard && !locked && <WeatherDecision card={weatherCard} onDecided={showChange} />}
        {/* Satu usulan sekaligus: satu tombol oranye per layar. */}
        {zoneCard && !weatherCard && !locked && <ZoneDecision card={zoneCard} onDecided={showChange} />}
        <div>
          {!locked && <SessionPanel today={today} />}
          <Checkin saved={today.body} onSaved={saveBody} onRedFlag={locked === "bendera_merah" ? null : reportRedFlag} />
          <BodyPanel body={today.body} uncheckedSignals={today.uncheckedSignals} />
          <div className="-mt-px"><WeatherPanel weather={today.weather} /></div>
        </div>
        {week && (
          <div>
            <WeekPlan week={week} today={today.date} title="Minggu ini" linked />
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
