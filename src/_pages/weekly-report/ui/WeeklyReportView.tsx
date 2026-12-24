"use client";

import { useCallback } from "react";
import { WeekStrip } from "@/entities/training-day";
import { ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { BackLink, ButtonLink, LoadFailure, Panel, StatusBanner, TITLE_CLASS } from "@/shared/ui";
import { fetchReport } from "../api/fetch-report";
import { formatWeek } from "../lib/format-week";
import type { WeeklyReport } from "../model/types";

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-28 surface" />
      <div className="h-48 surface" />
    </div>
  );
}

function ReportContent({ days, content: { plannedSessions, plannedMin, rides, minutes, review, nextWeek, overrides = 0 } }: Pick<WeeklyReport, "days" | "content">) {
  const done = days.filter(({ status }) => status === "selesai").length;
  return (
    <>
      <div>
        <p className="type-hero">{rides} ride</p>
        <p className="mt-2 text-lg">{minutes} menit gowes saat laporan ini dibuat.{plannedSessions > 0 && ` Rencananya ${plannedSessions} sesi, ${plannedMin} menit.`}</p>
      </div>
      {days.length > 0 && <WeekStrip sessions={days} summary={`${done} sesi selesai minggu itu`} />}
      <Panel title="Ulasan coach"><p className="max-w-prose text-lg">{review}</p></Panel>
      {overrides > 0 && <StatusBanner tone="perhatian" title="Peringatan lelah">Kamu mengabaikannya {overrides} kali. Beri badanmu waktu pulih minggu ini.</StatusBanner>}
      <Panel title="Minggu depan"><p className="max-w-prose text-lg">{nextWeek}</p></Panel>
      <ButtonLink href={ROUTES.home} variant="utama">Lihat program di Hari ini</ButtonLink>
    </>
  );
}

/** Minggu yang baru lewat dan rencana berikutnya (UF-05); dibuka dari notifikasi "Program barumu siap". */
export function WeeklyReportView({ weekStart }: { weekStart: string }) {
  const { data, error, retry } = useLoad(useCallback(() => fetchReport(weekStart), [weekStart]));
  return (
    <>
      <BackLink href={ROUTES.notifications}>Notifikasi</BackLink>
      <h1 className={`mt-5 wrap-anywhere ${TITLE_CLASS}`}>Laporan minggu</h1>
      {data && <p className="mt-2 text-lg text-muted">{formatWeek(data.weekStart)}</p>}
      <div className="mt-6 flex flex-col gap-6">
        {!data && (error ? <LoadFailure error={error} onRetry={retry} missingTitle="Laporan minggu itu belum ada" /> : <Skeleton />)}
        {data && <ReportContent days={data.days} content={data.content} />}
      </div>
    </>
  );
}
