"use client";

import type { ReactNode } from "react";
import { type Schedule, WEEKDAYS } from "@/entities/athlete";
import { describeSession, formatLongDate, SessionEffort, useToday, WeekPlan, WeekStrip } from "@/entities/training-day";
import { useSubmit } from "@/shared/lib";
import { Button, LoadError, Panel, StatusBanner } from "@/shared/ui";
import { completeOnboarding } from "../api/complete-onboarding";

function ScheduleRecap({ schedule }: { schedule: Schedule }) {
  const days = WEEKDAYS.filter((_, i) => schedule.days[i]?.available);
  return (
    <Panel title="Cek dulu jadwalmu">
      <p className="text-lg">{days.length === 0 ? "Belum ada hari yang bisa dipakai gowes." : `Gowes di hari ${days.join(", ")}.`}</p>
      <p className="mt-2 text-base text-muted">Setelah program disusun, perubahan jadwal baru berlaku minggu depan.</p>
    </Panel>
  );
}

type ProgramStepProps = { schedule: Schedule | null; clearance: ReactNode; onNext: () => void };

/** Titik awal dan program pertama (FR-ONB-09, FR-ONB-10). AI hanya berjalan setelah tombol ditekan. */
export function ProgramStep({ schedule, clearance, onNext }: ProgramStepProps) {
  const { today, error, reload, retry } = useToday();
  const compose = useSubmit(() => completeOnboarding().then(() => reload().catch(retry)).then(() => document.querySelector("h1")?.focus())); // tombolnya hilang: fokus ke judul; gagal memuat bukan gagal menyusun
  const skip = useSubmit(() => completeOnboarding().then(onNext)); // terkunci: server mencatat langkah ini tanpa menyusun program

  if (error) return <LoadError message={error} onRetry={retry} />;
  if (!today) return <div role="status" aria-label="Memuat" className="h-40 surface" />;
  if (clearance) {
    return (
      <div className="flex flex-col gap-6">
        {clearance}
        {skip.message && <StatusBanner tone="galat" title="Belum tersimpan">{skip.message}</StatusBanner>}
        <Button onClick={skip.submit} pendingLabel={skip.pending && "Menyimpan…"}>Lanjut tanpa program</Button>
      </div>
    );
  }
  if (today.week) {
    const { sessions } = today.week;
    const rides = sessions.filter(({ kind }) => kind !== "istirahat");
    const first = rides.find(({ status }) => status !== "terlewat");
    return (
      <div className="flex flex-col gap-6">
        <WeekStrip sessions={sessions} today={today.date} summary={`${rides.length} sesi sampai Minggu`} />
        {first && (
          <section>
            <h2 className="mb-4 type-heading">Sesi pertamamu {first.date === today.date ? "hari ini" : formatLongDate(first.date)}: {describeSession(first)}</h2>
            <SessionEffort session={first} hrEstimated={today.hrEstimated} hasFeel />
          </section>
        )}
        <Panel title="Kenapa programmu begini"><WeekPlan week={today.week} today={today.date} /></Panel>
        <Button variant="utama" onClick={onNext}>Lanjut</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {schedule && <ScheduleRecap schedule={schedule} />}
      {compose.message && <StatusBanner tone="galat" title="Belum tersusun">{compose.message}</StatusBanner>}
      <Button variant="utama" onClick={compose.submit} pendingLabel={compose.pending && "Menyusun…"}>Susun programku</Button>
      <p role="status" className="text-base text-muted">{compose.pending ? "Coach sedang menyusun. Bisa sampai satu menit." : ""}</p>
    </div>
  );
}
