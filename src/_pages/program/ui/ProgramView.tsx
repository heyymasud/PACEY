"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatShortDate, type Today, useToday, type Week, WeekPlan } from "@/entities/training-day";
import { ResumeButton } from "@/features/pause-program";
import { ROUTES, SCHEDULE_PATH } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { showToast } from "@/shared/lib";
import { ButtonLink, Columns, ICON_BUTTON_CLASS, ListSkeleton, LoadError, StaleNotice, StatusBanner } from "@/shared/ui";
import { AppHeader } from "@/widgets/app-shell";
import { NextEvent } from "./NextEvent";
import { WeekDetail } from "./WeekDetail";

/** Satu ruas per sesi, sama dengan angkanya. */
function WeekProgress({ week: { sessionCount: { done, total } } }: { week: Week }) {
  const t = useT();
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="type-heading">{t("Minggu ini")}</h2>
        <p className="text-base text-muted">{t("{done} dari {total} sesi selesai", { done, total })}</p>
      </div>
      <div aria-hidden className="mt-3 flex gap-1.5">
        {Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < done ? "draw-in bg-accent" : "well"}`} style={{ animationDelay: `${i * 90}ms` }} />)}
      </div>
    </div>
  );
}

/** Program sedang tidak berjalan: sebabnya, selalu di halaman. */
function Stopped({ today: { locked, pause }, onResumed }: { today: Today; onResumed: () => Promise<void> }) {
  const t = useT();
  if (locked) return <StatusBanner tone="perhatian" title={t("Program berhenti dulu")} action={<ButtonLink href={ROUTES.home}>{t("Ke Hari ini")}</ButtonLink>}>{t("Sebab dan langkah berikutnya ada di Hari ini.")}</StatusBanner>;
  if (pause) return <StatusBanner tone="info" title={t("Program dijeda sejak {shortDate}", { shortDate: formatShortDate(t, pause.since) })} action={<ResumeButton onResumed={onResumed} />}>{t("Tidak ada sesi sampai kamu melanjutkan. Minggu pertama setelah itu dibuat lebih ringan.")}</StatusBanner>;
  return <StatusBanner tone="info" title={t("Programmu sedang disusun")}>{t("Buka lagi beberapa menit lagi.")}</StatusBanner>;
}

/** Minggu ini, kenapa disusun begitu, dan event di depan (brief komposisi-premium § 3). */
export function ProgramView() {
  const t = useT();
  const { today, error, stale, refresh, retry } = useToday();
  const header = (
    <AppHeader title={t("Program")}>
      <Link href={SCHEDULE_PATH} aria-label={t("Atur jadwal")} title={t("Atur jadwal")} className={ICON_BUTTON_CLASS}><SlidersHorizontal aria-hidden size={20} strokeWidth={2.2} /></Link>
    </AppHeader>
  );
  const page = (content: ReactNode) => <>{header}<div className="flex flex-col gap-8">{content}</div></>;
  if (!today) return page(error ? <LoadError message={error} onRetry={retry} /> : <ListSkeleton rows={6} />);
  const week = today.locked ? null : today.week;
  const event = <NextEvent event={today.event} />;
  async function onResumed() {
    showToast(t("Program dilanjutkan."));
    if (await refresh()) document.querySelector("h1")?.focus(); // tombolnya hilang
  }
  return page(
    <>
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      {week
        ? <Columns start={<div><WeekProgress week={week} /><div className="mt-3"><WeekPlan week={week} today={today.date} linked /></div></div>} end={<><WeekDetail week={week} />{event}</>} />
        : <><Stopped today={today} onResumed={onResumed} />{event}</>}
    </>,
  );
}
