"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/entities/progress";
import { type Schedule, WEEKDAYS } from "@/entities/athlete";
import { describeSession, formatLongDate, SessionEffort, useToday, WeekPlan, WeekStrip } from "@/entities/training-day";
import { useSubmit } from "@/shared/lib";
import { Button, LoadError, Panel, StatusBanner } from "@/shared/ui";
import { completeOnboarding } from "../api/complete-onboarding";
import { useT } from "@/shared/i18n";

function ScheduleRecap({ schedule }: { schedule: Schedule }) {
  const t = useT();
  const days = WEEKDAYS.filter((_, i) => schedule.days[i]?.available);
  return (
    <Panel title={t("Cek dulu jadwalmu")}>
      <p className="text-lg">{days.length === 0 ? t("Belum ada hari yang bisa dipakai gowes.") : t("Gowes di hari {days}.", { days: days.map((day) => t(day)).join(", ") })}</p>
      <p className="mt-2 text-base text-muted">{t("Setelah program disusun, perubahan jadwal baru berlaku minggu depan.")}</p>
    </Panel>
  );
}

type ProgramStepProps = { schedule: Schedule | null; clearance: ReactNode; onNext: () => void };

/** Titik awal dan program pertama (FR-ONB-09, FR-ONB-10). AI hanya berjalan setelah tombol ditekan. */
export function ProgramStep({ schedule, clearance, onNext }: ProgramStepProps) {
  const t = useT();
  const { today, error, reload, retry } = useToday();
  const compose = useSubmit(() => completeOnboarding().then(() => reload().catch(retry)).then(() => document.querySelector("h1")?.focus())); // tombolnya hilang: fokus ke judul; gagal memuat bukan gagal menyusun
  const skip = useSubmit(() => completeOnboarding().then(onNext)); // terkunci: server mencatat langkah ini tanpa menyusun program

  if (error) return <LoadError message={error} onRetry={retry} />;
  if (!today) return <div role="status" aria-label={t("Memuat")} className="h-40 surface" />;
  if (clearance) {
    return (
      <div className="flex flex-col gap-6">
        {clearance}
        {skip.message && <StatusBanner tone="galat" title={t("Belum tersimpan")}>{skip.message}</StatusBanner>}
        <Button onClick={skip.submit} pendingLabel={skip.pending && t("Menyimpan…")}>{t("Lanjut tanpa program")}</Button>
      </div>
    );
  }
  if (today.week) {
    const { sessions } = today.week;
    const rides = sessions.filter(({ kind }) => kind !== "istirahat");
    const first = rides.find(({ status }) => status !== "terlewat");
    return (
      <div className="flex flex-col gap-6">
        <WeekStrip sessions={sessions} today={today.date} summary={t("{length} sesi sampai Minggu", { length: rides.length })} />
        {first && (
          <section>
            <h2 className="mb-4 type-heading">{t("Sesi pertamamu {nilai}: {session}", { nilai: first.date === today.date ? t("hari ini") : formatLongDate(t, first.date), session: describeSession(t, first) })}</h2>
            <SessionEffort session={first} hrEstimated={today.hrEstimated} hasFeel />
          </section>
        )}
        <Panel title={t("Kenapa programmu begini")}><WeekPlan week={today.week} today={today.date} /></Panel>
        <section className="surface flex flex-wrap items-center gap-4 px-5 py-4">
          <Avatar tier={today.progress.tier} gender={today.progress.gender} className="size-20" />
          <p className="min-w-[min(100%,10rem)] flex-1 text-lg">{t("Mulai dari sini. Avatarmu naik tier seiring kamu konsisten.")}</p>
        </section>
        <Button variant="utama" onClick={onNext}>{t("Lanjut")}</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {schedule && <ScheduleRecap schedule={schedule} />}
      {compose.message && <StatusBanner tone="galat" title={t("Belum tersusun")}>{compose.message}</StatusBanner>}
      <Button variant="utama" onClick={compose.submit} pendingLabel={compose.pending && t("Menyusun…")}>{t("Susun programku")}</Button>
      <p role="status" className="text-base text-muted">{compose.pending ? t("Coach sedang menyusun. Bisa sampai satu menit.") : ""}</p>
    </div>
  );
}
