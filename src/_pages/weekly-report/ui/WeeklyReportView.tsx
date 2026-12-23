"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { DataField, LINK_CLASS, LoadFailure, Panel, TITLE_CLASS } from "@/shared/ui";
import { fetchReport } from "../api/fetch-report";
import { formatWeek } from "../lib/format-week";
import type { WeeklyReport } from "../model/types";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-28 border border-rule bg-field" />
      <div className="h-48 border border-rule bg-field" />
    </div>
  );
}

function ReportContent({ content: { plannedSessions, plannedMin, rides, minutes, review, nextWeek, overrides = 0 } }: Pick<WeeklyReport, "content">) {
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] pr-px pb-px">
        <DataField label="Ride" value={rides} unit={plannedSessions > 0 ? `dari ${plannedSessions} sesi` : "ride"} />
        <DataField label="Waktu" value={minutes} unit={plannedMin > 0 ? `dari ${plannedMin} menit` : "menit"} />
      </div>
      <div>
        <Panel title="Ulasan coach"><p className="max-w-prose text-lg">{review}</p></Panel>
        {overrides > 0 && <Panel title="Peringatan lelah"><p className="max-w-prose text-lg">Kamu mengabaikannya {overrides} kali. Beri badanmu waktu pulih minggu ini.</p></Panel>}
        <Panel title="Minggu depan">
          <p className="max-w-prose text-lg">{nextWeek}</p>
          <Link href={ROUTES.home} className={`${LINK_CLASS} text-lg`}>Lihat program di Hari ini</Link>
        </Panel>
      </div>
    </>
  );
}

/** Minggu yang baru lewat dan rencana berikutnya (UF-05); dibuka dari notifikasi "Program barumu siap". */
export function WeeklyReportView({ weekStart }: { weekStart: string }) {
  const { data, error, retry } = useLoad(useCallback(() => fetchReport(weekStart), [weekStart]));
  return (
    <>
      <Link href={ROUTES.notifications} className={`${LINK_CLASS} gap-1 text-base`}><ArrowLeft aria-hidden size={20} />Notifikasi</Link>
      <h1 className={`mt-2 wrap-anywhere ${TITLE_CLASS}`}>Laporan minggu</h1>
      {data && <p className="mt-2 text-lg text-muted">{formatWeek(data.weekStart)}</p>}
      <div className="mt-6 flex flex-col gap-6">
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle="Laporan minggu itu belum ada" /> : <Skeleton />)}
        {data && <ReportContent content={data.content} />}
      </div>
    </>
  );
}
