"use client";

import { Check } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { formatLongDate, formatRideWindow, formatShortDate, SESSION_LABELS, SessionDial, SessionEffort } from "@/entities/training-day";
import { WeatherPanel, WeatherVerdict } from "@/entities/weather";
import { cardWarning, WeatherDecision } from "@/features/decide-card";
import { ROUTES, sessionPath } from "@/shared/config";
import { showToast, useLoad } from "@/shared/lib";
import { Badge, Columns, LoadFailure, PageHeader, StaleNotice } from "@/shared/ui";
import { fetchSession } from "../api/session-api";
import type { ReplaceCard, SessionDetail } from "../model/types";
import { ChangeSession } from "./ChangeSession";
import { FeelPanel } from "./FeelPanel";
import { FuelingPlan } from "./FuelingPlan";
import { ProposalCard } from "./ProposalCard";
import { useT } from "@/shared/i18n";

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")}>
      <Columns start={<div className="mx-auto my-2 aspect-square w-50 max-w-full rounded-full bg-ink/5 lg:w-60" />} end={<div className="h-64 surface" />} />
    </div>
  );
}

type SessionContentProps = { detail: SessionDetail; /** Usulan pengganti yang menunggu diputuskan. */ card: ReplaceCard | null; onCardClosed: () => void; onChanged: (message: string, nextId?: string) => Promise<void>; onSwapped: () => Promise<boolean> };

function SessionContent({ detail, card, onCardClosed, onChanged, onSwapped }: SessionContentProps) {
  const t = useT();
  const { session, hrEstimated, fueling, weather, weatherCard } = detail;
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
      {/* Satu keputusan sekali waktu: usulan cuaca diputuskan dulu. */}
      {card && !weatherCard && <ProposalCard key={card.id} card={card} takesFocus={card.id !== detail.card?.id} onClosed={onCardClosed} onChanged={onChanged} />}
      <Columns
        start={<>
          {isWarning && verdict}
          <div className="flex flex-col gap-4">
            {session.durationMin > 0 ? <SessionEffort session={session} hrEstimated={hrEstimated} /> : <SessionDial session={session} />}
            <p className="max-w-prose text-base">{session.explanation}</p>
          </div>
          {!isWarning && verdict}
          {isTipUrgent && weatherPanel}
          <FeelPanel session={session} hrEstimated={hrEstimated} />
        </>}
        end={<>
          {fueling && <FuelingPlan sessionId={session.id} fueling={fueling} durationMin={session.durationMin} onSwapped={onSwapped} />}
          {!isTipUrgent && weatherPanel}
        </>}
      />
    </>
  );
}

/** Satu sesi: apa yang dijalani, makan & minumnya, dan mengubahnya (UF-03, UF-06). */
export function SessionView({ initialId }: { initialId: string }) {
  const t = useT();
  const [sessionId, setSessionId] = useState(initialId);
  /** Usulan yang baru diminta di sini, atau ditutup di sini (null). */
  const [requested, setRequested] = useState<ReplaceCard | null | undefined>(undefined);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // useCallback: useLoad memuat ulang setiap kali fungsinya berganti, jadi harus stabil per sesi.
  const { data: loaded, error, stale, refresh, retry } = useLoad(useCallback(() => fetchSession(sessionId), [sessionId]));
  const data = loaded?.session.id === sessionId ? loaded : null; // setelah diganti, sesi lama tidak boleh tampil di alamat baru

  /** Sesi pengganti punya alamat sendiri; halaman tetap di tempat. */
  async function showChange(message: string, nextId = sessionId) {
    showToast(message);
    setRequested(undefined);
    if (nextId === sessionId) {
      if (!(await refresh())) return; // tersimpan; StaleNotice yang memberi tahu dan mengambil fokus
    } else {
      window.history.replaceState(null, "", sessionPath(nextId));
      setSessionId(nextId);
    }
    titleRef.current?.focus();
  }

  const card = requested === undefined ? data?.card ?? null : requested;
  const canChange = data !== null && data.canChange && !data.weatherCard && !card;
  return (
    <>
      <PageHeader
        back={ROUTES.program} titleRef={titleRef} title={data ? t(SESSION_LABELS[data.session.kind]) : t("Sesi")}
        detail={data && [formatShortDate(t, data.session.date), data.session.status !== "selesai" && data.weather && formatRideWindow(t, data.weather.rideTime, data.session.durationMin)].filter(Boolean).join(", ")}
        actions={canChange && <ChangeSession key={`${data.session.id}-${data.session.date}`} detail={data} name={`${t(SESSION_LABELS[data.session.kind])}, ${formatLongDate(t, data.session.date)}`} onChanged={showChange} onProposed={setRequested} />}
      />
      <div data-wide className="flex flex-col gap-8">
        {data?.session.status === "selesai" && <p className="-mt-2"><Badge icon={Check}>{t("Selesai")}</Badge></p>}
        {data && stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Sesi tidak ditemukan")} missingText={t("Programmu mungkin sudah berubah.")} /> : <Skeleton />)}
        {data && <SessionContent detail={data} card={card} onCardClosed={() => setRequested(null)} onChanged={showChange} onSwapped={refresh} />}
      </div>
    </>
  );
}
