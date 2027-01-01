"use client";

import { Award } from "lucide-react";
import { useCallback } from "react";
import { describeBadge, fetchMonthReport, type MonthReport, ProofList } from "@/entities/progress";
import { ROUTES } from "@/shared/config";
import { type T, useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { ButtonLink, LoadFailure, PageHeader, Panel } from "@/shared/ui";

/** "2026-12" → "Desember 2026". */
const formatMonth = (t: T, month: string) => new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${month}-01T00:00:00Z`));

function Skeleton() {
  const t = useT();
  return <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-8"><div className="h-28 surface" /><div className="h-64 surface" /></div>;
}

function ReportContent({ report: { rides, km, minutes, longestKm, weeks, xp, badges, badgeRules, proof } }: { report: MonthReport }) {
  const t = useT();
  const number = (value: number) => value.toLocaleString(t.locale);
  return (
    <>
      <section className="hero p-5 wrap-anywhere">
        <p className="type-hero">{t("{rides} ride", { rides })}</p>
        <p className="mt-2 text-base text-muted">{rides === 0 ? t("Tidak ada ride bulan itu.") : t("{km} km, {hours} jam. Terjauh {longest} km.", { km: number(km), hours: number(Math.round(minutes / 6) / 10), longest: number(longestKm) })}</p>
      </section>
      <Panel title={t("Yang berubah")}><ProofList proof={proof} /></Panel>
      <Panel title={t("Konsistensi")}>
        <p className="text-base">{weeks.total === 0 ? t("Belum ada minggu program yang selesai bulan itu.") : t("Minggu konsisten: {consistent} dari {total}.", weeks)} {t("Kamu mengumpulkan {xp} XP.", { xp: number(xp) })}</p>
        {badges.length > 0 && <ul aria-label={t("Lencana bulan itu")} className="mt-3 flex flex-col gap-2">{badges.map((key) => <li key={key} className="flex items-center gap-3 text-lg font-semibold"><span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full accent-fill"><Award size={18} /></span><span className="min-w-0 wrap-anywhere">{describeBadge(t, key, badgeRules).name}</span></li>)}</ul>}
      </Panel>
      <ButtonLink href={ROUTES.progress} variant="utama">{t("Lihat progresmu sekarang")}</ButtonLink>
    </>
  );
}

/** Rapor satu bulan kalender (FR-GAM-05); dibuka dari notifikasi tanggal 1 atau halaman Progres. */
export function MonthlyReportView({ month }: { month: string }) {
  const t = useT();
  const { data, error, retry } = useLoad(useCallback(() => fetchMonthReport(month), [month]));
  return (
    <>
      <PageHeader back={ROUTES.progress} title={t("Rapor bulan")} detail={data && formatMonth(t, data.month)} />
      <div className="flex flex-col gap-8">
        {data ? <ReportContent report={data} /> : error ? <LoadFailure error={error} onRetry={retry} missingTitle={t("Belum ada rapor untuk bulan itu")} missingText={t("Rapor dibuat setiap tanggal 1 untuk bulan sebelumnya.")} /> : <Skeleton />}
      </div>
    </>
  );
}
