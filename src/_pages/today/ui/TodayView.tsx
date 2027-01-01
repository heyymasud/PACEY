"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useToday, WeekStrip } from "@/entities/training-day";
import { WeatherLine } from "@/entities/weather";
import { cardWarning, FuelLevelDecision, WeatherDecision, ZoneDecision } from "@/features/decide-card";
import { ROUTES } from "@/shared/config";
import { showToast } from "@/shared/lib";
import { Columns, LoadError, StaleNotice } from "@/shared/ui";
import { BodyPanel } from "./BodyPanel";
import { Checkin } from "./Checkin";
import { NextPanel } from "./NextPanel";
import { SessionPanel } from "./SessionPanel";
import { SyncRow } from "./SyncRow";
import { TodayBanners } from "./TodayBanners";
import { TodayHeader } from "./TodayHeader";
import { useT } from "@/shared/i18n";

const focusTitle = () => document.querySelector("h1")?.focus();

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-6">
      <div className="h-19 rounded-card bg-ink/5" />
      <Columns start={<div className="h-72 surface" />} end={<div className="h-48 surface" />} />
    </div>
  );
}

export function TodayView() {
  const t = useT();
  const { today, error, stale, reload, refresh, retry } = useToday();
  const [hasReported, setReported] = useState(false);
  // Kembali dari halaman izin intervals.icu: kabarnya sekali saja, jadi tandanya dibuang dari alamat.
  const router = useRouter();
  const isJustConnected = useSearchParams().get("koneksi") === "berhasil";
  useEffect(() => {
    if (!isJustConnected) return;
    showToast(t("intervals.icu terhubung. Riwayat latihanmu sedang diambil."));
    router.replace(ROUTES.home);
  }, [isJustConnected, router, t]);
  if (!today) {
    return <><TodayHeader />{error ? <LoadError message={error} onRetry={retry} /> : <Skeleton />}</>;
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
  const checkin = <Checkin saved={today.body} onSaved={reload} onRedFlag={locked === "bendera_merah" ? null : reportRedFlag} />;
  const body = <BodyPanel body={today.body} uncheckedSignals={today.uncheckedSignals} />;
  /** Tanpa sesi, kolom kirinya kosong di desktop: check-in mengisinya. */
  const isPaused = !locked && !session && today.pause !== null;
  const isLockPending = hasReported && today.locked !== "bendera_merah";
  /** Tombol yang ditekan hilang bersama banner atau kartunya: kabarnya lewat toast, lalu fokus ke judul. */
  async function showChange(message: string) {
    showToast(message);
    setReported(false);
    if (await refresh()) focusTitle(); // gagal: StaleNotice yang memberi tahu dan mengambil fokus
  }
  async function reportRedFlag() {
    setReported(true);
    await refresh();
  }
  return (
    <>
      <TodayHeader date={today.date} />
      <div className="flex flex-col gap-6">
        {stale > 0 && !isLockPending && <StaleNotice failures={stale} onRefresh={refresh} />}
        <TodayBanners today={today} hasReported={hasReported} onChanged={showChange} />
        {weatherCard && !locked && <WeatherDecision card={weatherCard} warning={warning} onDecided={showChange} />}
        {/* Satu usulan sekaligus: satu tombol utama per layar. */}
        {zoneCard && !weatherCard && !locked && <ZoneDecision card={zoneCard} onDecided={showChange} />}
        {fuelLevelCard && !zoneCard && !weatherCard && !locked && <FuelLevelDecision card={fuelLevelCard} onDecided={showChange} />}
        {week && !locked && <WeekStrip sessions={week.sessions} events={week.events} today={today.date} href={ROUTES.program} summary={summary} />}
        <div className="flex flex-col gap-8">
          <Columns
            start={<>
              {!locked && <SessionPanel today={today} session={session} isPrimary={isPrimaryFree} hasWarningCard={warning !== null} afterRide={{ reload, onMoved: showChange, onRefused: refresh }} />}
              {isPaused && checkin}
            </>}
            end={<>
              {isPaused ? body : <div className="flex flex-col gap-3">{checkin}{body}</div>}
            </>}
          />
          <Columns
            start={<WeatherLine weather={today.weather} hasTip={hasTip} />}
            end={<>
              {!locked && <NextPanel today={today} />}
              <SyncRow today={today} reload={reload} />
            </>}
          />
        </div>
      </div>
    </>
  );
}
