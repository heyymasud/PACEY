"use client";

import { useCallback, useState } from "react";
import { formatLongDate, useToday, WeekStrip } from "@/entities/training-day";
import { WeatherLine } from "@/entities/weather";
import { cardWarning, FuelLevelDecision, WeatherDecision, ZoneDecision } from "@/features/decide-card";
import { Columns, LoadError, StaleNotice } from "@/shared/ui";
import { BodyPanel } from "./BodyPanel";
import { Checkin } from "./Checkin";
import { EventPanel } from "./EventPanel";
import { LoadPanel } from "./LoadPanel";
import { ProgressPanel } from "./ProgressPanel";
import { RideList } from "./RideList";
import { SessionPanel } from "./SessionPanel";
import { SyncFooter } from "./SyncFooter";
import { TodayBanners } from "./TodayBanners";
import { TrendPanel } from "./TrendPanel";
import { useT } from "@/shared/i18n";

const WEEK_ID = "rencana-minggu";

const focusTitle = () => document.querySelector("h1")?.focus();

function openPlan() {
  const plan = document.getElementById(WEEK_ID);
  if (plan instanceof HTMLDetailsElement) plan.open = true;
}

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="mt-6 flex flex-col gap-4">
      <div className="h-20 glass" />
      <Columns start={<div className="mx-auto my-6 aspect-square w-50 max-w-full surface !rounded-full lg:w-64" />} end={<div className="h-24 surface lg:h-72" />} />
    </div>
  );
}

export function TodayView() {
  const t = useT();
  const { today, error, stale, reload, refresh, retry } = useToday();
  const [notice, setNotice] = useState("");
  const [hasReported, setReported] = useState(false);
  /** Ride-nya masuk → kartu "Sudah gowes?" hilang bersama tombolnya. */
  const checkRide = useCallback(async () => {
    const fresh = await reload();
    if (fresh.afterRide) return;
    setNotice(t("Ride-mu sudah masuk."));
    focusTitle();
  }, [reload, t]);
  if (!today) {
    if (!error) return <Skeleton />;
    return <div className="mt-6"><LoadError message={error} onRetry={retry} /></div>;
  }
  const { week, weatherCard, zoneCard, fuelLevelCard } = today;
  const session = week?.sessions.find(({ date }) => date === today.date);
  const summary = week ? t("{done} dari {total} sesi selesai", { done: week.sessionCount.done, total: week.sessionCount.total }) : "";
  /** Usulan dan "Hubungkan intervals.icu" punya tombol utamanya sendiri. */
  const isPrimaryFree = !weatherCard && !zoneCard && !fuelLevelCard && today.connection !== "belum";
  /** Laporan yang sudah tersimpan mengunci layar tanpa menunggu muat ulang. */
  const locked = hasReported ? "bendera_merah" : today.locked;
  /** Sebelum jam mulai, sarannya sudah tampil di putusan cuaca sesinya; setelah sesi selesai, tidak berlaku lagi. */
  const hasVerdict = !locked && Boolean(session && session.durationMin > 0) && today.weather.available && today.weather.level !== null;
  const hasTip = !hasVerdict && session?.status !== "selesai";
  /** Larangan yang punya usulan tampil sebagai satu kartu, bukan dua. */
  const warning = cardWarning(t, weatherCard, today.weather, today.date);
  const checkin = <Checkin saved={today.body} onSaved={saveBody} onRedFlag={locked === "bendera_merah" ? null : reportRedFlag} />;
  /** Tanpa sesi, kolom kirinya kosong di desktop: check-in mengisinya. */
  const isPaused = !locked && !session && today.pause !== null;
  const isLockPending = hasReported && today.locked !== "bendera_merah";
  /** Tombol yang ditekan hilang bersama banner atau kartunya: umumkan hasilnya, lalu fokus ke judul. */
  async function showChange(message: string) {
    setNotice(message);
    setReported(false);
    if (await refresh()) focusTitle(); // gagal: StaleNotice yang memberi tahu dan mengambil fokus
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
      <p className="text-lg text-muted">{formatLongDate(t, today.date)}</p>
      <p role="status" className={notice ? "mt-4 glass px-5 py-4 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {stale > 0 && !isLockPending && <div className="mt-4"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div className="mt-4 flex flex-col gap-6">
        <TodayBanners today={today} hasReported={hasReported} onChanged={showChange} />
        {weatherCard && !locked && <WeatherDecision card={weatherCard} warning={warning} onDecided={showChange} />}
        {/* Satu usulan sekaligus: satu tombol utama per layar. */}
        {zoneCard && !weatherCard && !locked && <ZoneDecision card={zoneCard} onDecided={showChange} />}
        {fuelLevelCard && !zoneCard && !weatherCard && !locked && <FuelLevelDecision card={fuelLevelCard} onDecided={showChange} />}
        {week && !locked && <WeekStrip sessions={week.sessions} events={week.events} today={today.date} href={`#${WEEK_ID}`} onOpen={openPlan} summary={summary} />}
        <Columns
          start={<>
            {!locked && <SessionPanel today={today} session={session} isPrimary={isPrimaryFree} hasWarningCard={warning !== null} afterRide={{ onSynced: checkRide, onMoved: showChange, onRefused: refresh }} />}
            <WeatherLine weather={today.weather} hasTip={hasTip} />
            {today.event && today.event.daysUntil > 0 && !locked && <EventPanel event={today.event} />}
            {isPaused && checkin}
          </>}
          end={<>
            {!isPaused && checkin}
            <BodyPanel body={today.body} uncheckedSignals={today.uncheckedSignals} />
            {week && !locked && <LoadPanel week={week} today={today.date} summary={summary} planId={WEEK_ID} />}
            <ProgressPanel progress={today.progress} />
          </>}
        />
        <Columns
          start={<TrendPanel trend={today.trend} />}
          end={<RideList rides={today.rides} />}
        />
        <SyncFooter connection={today.connection} lastSyncAt={today.lastSyncAt} onSynced={reload} />
      </div>
    </>
  );
}
