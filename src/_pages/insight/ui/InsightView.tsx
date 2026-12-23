"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { describeSession, formatLongDate, formatShortDate, SESSION_LABELS } from "@/entities/training-day";
import { RateCoach } from "@/features/rate-coach";
import { intervalsActivityUrl, rideChatPath, ROUTES, sessionPath } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { ButtonLink, LINK_CLASS, LoadFailure, Panel, TITLE_CLASS } from "@/shared/ui";
import { fetchInsight } from "../api/insight-api";
import { rideText } from "../lib/texts";
import type { Insight } from "../model/types";
import { AssessmentPanel } from "./AssessmentPanel";
import { RideDetails } from "./RideDetails";
import { RpeChoice } from "./RpeChoice";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-52 border border-rule bg-field" />
      <div className="h-28 border border-rule bg-field" />
      <div className="h-40 border border-rule bg-field" />
    </div>
  );
}

function ProgramImpact({ change, next }: { change: Insight["programChange"]; next: Insight["nextSession"] }) {
  return (
    <Panel title="Dampak ke program">
      <p className="max-w-prose text-lg">{change ? `Ride ini berat, jadi ${describeSession(change.from)} di ${formatLongDate(change.date)} diganti ${describeSession(change.to)}.` : "Jadwalmu tidak berubah."}</p>
      {next && <Link href={sessionPath(next.id)} className={`${LINK_CLASS} text-lg`}>Berikutnya: {SESSION_LABELS[next.kind]}, {formatShortDate(next.date)}, {next.durationMin} menit</Link>}
    </Panel>
  );
}

function InsightContent({ insight, onSaved }: { insight: Insight; onSaved: (updated: Insight) => void }) {
  return (
    <>
      <div><AssessmentPanel insight={insight} /><RpeChoice insight={insight} onSaved={onSaved} /></div>
      <div>
        <Panel title="Yang bagus"><p className="max-w-prose text-lg">{insight.text.good}</p></Panel>
        <section className="relative -my-px border-2 border-ink bg-field px-4 py-3">
          <h2 className="mb-2 font-data text-2xl font-semibold">Satu hal yang diperbaiki</h2>
          <p className="max-w-prose text-lg">{insight.text.improve}</p>
        </section>
        <ProgramImpact change={insight.programChange} next={insight.nextSession} />
      </div>
      <section aria-label="Ulasan coach" className="flex flex-col items-start gap-3">
        <ButtonLink href={rideChatPath(insight.id, insight.date)}>Tanya coach soal ride ini</ButtonLink>
        <RateCoach targetType="insight" targetId={insight.id} saved={insight.rating} />
      </section>
      <RideDetails insight={insight} />
      <a href={intervalsActivityUrl(insight.intervalsId)} target="_blank" rel="noreferrer" className={`${LINK_CLASS} gap-1.5 self-start text-base`}>Buka di intervals.icu<ExternalLink aria-hidden size={18} /></a>
    </>
  );
}

/** Satu ride: sesuai rencana atau tidak, dan satu hal yang diperbaiki (UF-04). */
export function InsightView({ rideId }: { rideId: string }) {
  const { data, error, retry } = useLoad(useCallback(() => fetchInsight(rideId), [rideId]));
  /** Isi terbaru setelah rasa ride disimpan. */
  const [updated, setUpdated] = useState<Insight | null>(null);
  const insight = updated ?? data;
  return (
    <>
      <Link href={ROUTES.home} className={`${LINK_CLASS} gap-1 text-base`}><ArrowLeft aria-hidden size={20} />Hari ini</Link>
      <h1 className={`mt-2 wrap-anywhere ${TITLE_CLASS}`}>{insight ? `Ride ${formatLongDate(insight.date)}` : "Ride"}</h1>
      {insight && <p className="mt-2 text-lg text-muted">{rideText(insight.ride)}</p>}
      <div className="mt-6 flex flex-col gap-6">
        {!insight && (error ? <LoadFailure error={error} onRetry={retry} missingTitle="Ride tidak ditemukan" missingText="Ride ini mungkin sudah dihapus di intervals.icu." /> : <Skeleton />)}
        {insight && <InsightContent insight={insight} onSaved={setUpdated} />}
      </div>
    </>
  );
}
