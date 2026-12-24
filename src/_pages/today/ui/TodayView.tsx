"use client";

import { useState } from "react";
import { formatLongDate, useToday, WeekPlan, WeekStrip } from "@/entities/training-day";
import { WeatherPanel } from "@/entities/weather";
import { WeatherDecision, ZoneDecision } from "@/features/decide-card";
import { Columns, LoadError, StaleNotice } from "@/shared/ui";
import { nextSession } from "../lib/next-session";
import { BodyPanel } from "./BodyPanel";
import { Checkin } from "./Checkin";
import { LoadPanel } from "./LoadPanel";
import { RideList } from "./RideList";
import { SessionPanel } from "./SessionPanel";
import { SyncFooter } from "./SyncFooter";
import { TodayBanners } from "./TodayBanners";
import { TrendPanel } from "./TrendPanel";

const WEEK_ID = "rencana-minggu";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="mt-6 flex flex-col gap-4">
      <div className="h-20 glass" />
      <Columns start={<div className="mx-auto my-6 aspect-square w-50 max-w-full surface !rounded-full lg:w-64" />} end={<div className="h-24 surface lg:h-72" />} />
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
  const session = week?.sessions.find(({ date }) => date === today.date);
  const summary = week ? `${week.sessionCount.done} dari ${week.sessionCount.total} sesi selesai` : "";
  /** Usulan dan "Hubungkan intervals.icu" punya tombol utamanya sendiri. */
  const isPrimaryFree = !weatherCard && !zoneCard && today.connection !== "belum";
  /** Laporan yang sudah tersimpan mengunci layar tanpa menunggu muat ulang. */
  const locked = hasReported ? "bendera_merah" : today.locked;
  /** Putusan cuaca tampil di sesi, jadi sarannya tidak diulang di panel cuaca. */
  const hasVerdict = !locked && Boolean(session && session.durationMin > 0 && session.status !== "selesai");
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
      <p role="status" className={notice ? "mt-4 glass px-5 py-4 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {stale > 0 && !isLockPending && <div className="mt-4"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div className="mt-6 flex flex-col gap-6">
        <TodayBanners today={today} hasReported={hasReported} onChanged={showChange} />
        {weatherCard && !locked && <WeatherDecision card={weatherCard} onDecided={showChange} />}
        {/* Satu usulan sekaligus: satu tombol utama per layar. */}
        {zoneCard && !weatherCard && !locked && <ZoneDecision card={zoneCard} onDecided={showChange} />}
        {week && !locked && <WeekStrip sessions={week.sessions} today={today.date} href={`#${WEEK_ID}`} summary={summary} />}
        <Columns
          start={!locked && <SessionPanel today={today} session={session} isPrimary={isPrimaryFree} />}
          end={<>
            <Checkin saved={today.body} onSaved={saveBody} onRedFlag={locked === "bendera_merah" ? null : reportRedFlag} />
            <BodyPanel body={today.body} uncheckedSignals={today.uncheckedSignals} />
            <WeatherPanel weather={today.weather} hasVerdict={hasVerdict} />
            {week && !locked && <LoadPanel load={week.load} summary={summary} next={nextSession(week.sessions, today.date)} />}
          </>}
        />
        <Columns
          start={week && !locked && <div id={WEEK_ID} className="scroll-mt-4"><WeekPlan week={week} today={today.date} title="Rencana minggu ini" linked /></div>}
          end={<RideList rides={today.rides} />}
        />
        <TrendPanel trend={today.trend} />
        <SyncFooter connection={today.connection} lastSyncAt={today.lastSyncAt} onSynced={reload} />
      </div>
    </>
  );
}
