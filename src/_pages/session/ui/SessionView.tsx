"use client";

import { Check } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { formatLongDate, formatRideWindow, SESSION_LABELS, SessionDial, SessionEffort } from "@/entities/training-day";
import { WeatherPanel, WeatherVerdict } from "@/entities/weather";
import { cardWarning, WeatherDecision } from "@/features/decide-card";
import { ROUTES, sessionPath } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { BackLink, Badge, Columns, LoadFailure, StaleNotice, TITLE_CLASS } from "@/shared/ui";
import { fetchSession } from "../api/session-api";
import type { SessionDetail } from "../model/types";
import { ChangeSession } from "./ChangeSession";
import { FeelPanel } from "./FeelPanel";
import { FuelingPlan } from "./FuelingPlan";
import { useT } from "@/shared/i18n";

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")}>
      <Columns start={<div className="mx-auto my-2 aspect-square w-50 max-w-full surface !rounded-full lg:w-64" />} end={<div className="h-64 surface" />} />
    </div>
  );
}

type SessionContentProps = { detail: SessionDetail; onChanged: (message: string, nextId?: string) => Promise<void>; onSwapped: () => Promise<boolean> };

function SessionContent({ detail, onChanged, onSwapped }: SessionContentProps) {
  const t = useT();
  const { session, hrEstimated, fueling, weather, weatherCard, canChange } = detail;
  /** Cuaca jam rencana tidak berlaku lagi untuk sesi yang sudah dijalani. */
  const forecast = session.status === "selesai" ? null : weather;
  const level = forecast?.available ? forecast.level : null;
  const isWarning = level === "hati_hati" || level === "tunda";
  /** Sesi sedang berjalan: tidak ada putusan, jadi sarannya di panel harus tetap di atas. */
  const isTipUrgent = forecast?.available && !level && forecast.tip !== null;
  const warning = cardWarning(t, weatherCard, forecast, session.date);
  const verdict = forecast && !warning && <WeatherVerdict weather={forecast} />;
  const weatherPanel = forecast && <WeatherPanel weather={forecast} />;
  return (
    <>
      {weatherCard && <WeatherDecision card={weatherCard} warning={warning} onDecided={onChanged} />}
      <Columns
        start={<>
          {isWarning && verdict}
          <div className="flex flex-col gap-4">
            {session.durationMin > 0 ? <SessionEffort session={session} hrEstimated={hrEstimated} /> : <SessionDial session={session} />}
            <p className="max-w-prose text-lg">{session.explanation}</p>
          </div>
          {!isWarning && verdict}
          {isTipUrgent && weatherPanel}
          <FeelPanel session={session} hrEstimated={hrEstimated} />
        </>}
        end={<>
          {fueling && <FuelingPlan sessionId={session.id} fueling={fueling} durationMin={session.durationMin} onSwapped={onSwapped} />}
          {!isTipUrgent && weatherPanel}
          {/* Satu keputusan sekali waktu: usulan cuaca diputuskan dulu. */}
          {canChange && !weatherCard && <ChangeSession key={`${session.id}-${session.date}-${session.rideTime}`} detail={detail} onChanged={onChanged} />}
        </>}
      />
    </>
  );
}

/** Satu sesi: apa yang dijalani, makan & minumnya, dan mengubahnya (UF-03, UF-06). */
export function SessionView({ initialId }: { initialId: string }) {
  const t = useT();
  const [sessionId, setSessionId] = useState(initialId);
  const [notice, setNotice] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  // useCallback: useLoad memuat ulang setiap kali fungsinya berganti, jadi harus stabil per sesi.
  const { data: loaded, error, stale, refresh, retry } = useLoad(useCallback(() => fetchSession(sessionId), [sessionId]));
  const data = loaded?.session.id === sessionId ? loaded : null; // setelah diganti, sesi lama tidak boleh tampil di alamat baru

  /** Sesi pengganti punya alamat sendiri; halaman tetap di tempat supaya hasilnya terbaca. */
  async function showChange(message: string, nextId = sessionId) {
    setNotice(message);
    if (nextId === sessionId) {
      if (!(await refresh())) return; // tersimpan; StaleNotice yang memberi tahu dan mengambil fokus
    } else {
      window.history.replaceState(null, "", sessionPath(nextId));
      setSessionId(nextId);
    }
    titleRef.current?.focus();
  }

  return (
    <>
      <BackLink href={ROUTES.home}>{t("Hari ini")}</BackLink>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 ref={titleRef} tabIndex={-1} className={`min-w-0 wrap-anywhere outline-none ${TITLE_CLASS}`}>{data ? t(SESSION_LABELS[data.session.kind]) : t("Sesi")}</h1>
        {data?.session.status === "selesai" ? <Badge icon={Check}>{t("Selesai")}</Badge> : data?.weather && <span className="text-lg font-bold">{formatRideWindow(t, data.weather.rideTime, data.session.durationMin)}</span>}
      </div>
      {data && <p className="mt-2 text-base text-muted">{formatLongDate(t, data.session.date)}</p>}
      <p role="status" className={notice ? "mt-4 glass px-5 py-4 text-lg font-semibold" : "sr-only"}>{notice}</p>
      {data && stale > 0 && <div className="mt-4"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div data-wide className="mt-6 flex flex-col gap-6">
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Sesi tidak ditemukan")} missingText={t("Programmu mungkin sudah berubah.")} /> : <Skeleton />)}
        {data && <SessionContent detail={data} onChanged={showChange} onSwapped={refresh} />}
      </div>
    </>
  );
}
