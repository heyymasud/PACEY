"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { type SaveResult, saveOnboardingStep, type Settings, useSettings } from "@/entities/athlete";
import { DoctorClearance } from "@/features/doctor-clearance";
import { DeviceForm, GoalsForm, ProfileForm, ScheduleForm } from "@/features/edit-athlete";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { LoadError, StaleNotice, StatusBanner } from "@/shared/ui";
import { ConnectStep } from "./ConnectStep";
import { InstallStep } from "./InstallStep";
import { ProgramStep } from "./ProgramStep";
import { ScreeningStep } from "./ScreeningStep";
import { StepHeader } from "./StepHeader";
import { WelcomeStep } from "./WelcomeStep";
import { useT } from "@/shared/i18n";

/** Urutan sama dengan STEP_SECTIONS di server/profile/onboarding.ts. */
const STEPS = [
  { title: "Kenalan dulu", intro: "Sekitar 5 menit. Boleh berhenti kapan saja; kamu lanjut dari layar terakhir." },
  { title: "Hubungkan intervals.icu", intro: "Dari sini PACEY membaca ride, detak jantung, dan tidurmu." },
  { title: "Pakai alat apa?", intro: "Jenis sensor menentukan seberapa jauh angka detak jantungmu bisa dipercaya." },
  { title: "Tentang kamu", intro: "Untuk menghitung beban latihan, saran makan, dan cuaca di tempatmu." },
  { title: "Cek kesehatan", intro: "Jawab jujur. Jawabanmu hanya dipakai untuk menjaga latihanmu aman." },
  { title: "Mau ke mana?", intro: "Program disusun untuk target utamamu." },
  { title: "Kapan bisa gowes?", intro: "Sesi hanya dijadwalkan di hari yang kamu centang." },
  { title: "Program pertamamu", intro: "Disusun dari data dan jadwalmu, mulai hari ini sampai Minggu." },
  { title: "Pasang di layar utama", intro: "PACEY terbuka seperti aplikasi biasa, tanpa mengetik alamat." },
] as const;

type FlowProps = { settings: Settings; stale: number; refresh: () => Promise<boolean> };

function Flow({ settings, stale, refresh }: FlowProps) {
  const t = useT();
  const router = useRouter();
  const [step, setStep] = useState(() => Math.min(settings.onboardingStep, STEPS.length));
  const [replaced, setReplaced] = useState<SaveResult["wilayahReplaced"]>();
  const goTo = (target: number) => {
    setReplaced(undefined);
    setStep(target);
  };
  const save = async (data?: unknown) => {
    const result = await saveOnboardingStep(step, data);
    if (step === STEPS.length) return router.replace(ROUTES.home);
    if (!(await refresh())) return; // tersimpan; StaleNotice yang memberi tahu
    goTo(step + 1);
    setReplaced(result.wilayahReplaced);
  };
  const plain = useSubmit(() => save(step === 1 ? { language: t.language } : undefined));
  const clearance = settings.locked ? <DoctorClearance hasCoach={false} onCleared={async () => { if (await refresh()) document.querySelector("h1")?.focus(); }} /> : null;
  const form = { submitLabel: t("Lanjut"), onSave: save };

  const screens: ReactNode[] = [
    <WelcomeStep key={1} {...plain} />,
    <ConnectStep key={2} {...plain} connection={settings.connection} onChanged={refresh} />,
    <DeviceForm key={3} {...form} initial={settings.device} deviceHint={settings.connection.deviceHint} />,
    <ProfileForm key={4} isPaged {...form} initial={settings.profile} />,
    <ScreeningStep key={5} settings={settings} clearance={clearance} refresh={refresh} onNext={() => goTo(step + 1)} />,
    <GoalsForm key={6} {...form} initial={settings.goals} />,
    <ScheduleForm key={7} {...form} initial={settings.schedule} />,
    <ProgramStep key={8} schedule={settings.schedule} clearance={clearance} onNext={() => goTo(step + 1)} />,
    <InstallStep key={9} {...plain} />,
  ];
  const current = STEPS[step - 1] ?? STEPS[0];
  return (
    <>
      <StepHeader step={step} total={STEPS.length} title={t(current.title)} intro={t(current.intro)} onBack={step > 1 ? () => goTo(step - 1) : undefined} />
      {replaced && (
        <div className="mt-6">
          <StatusBanner tone="info" title={t("Cuaca memakai {used}", { used: replaced.used })}>{t("Prakiraan cuaca belum ada untuk {chosen}. Kami pakai {used}, kelurahan terdekat di kota yang sama.", { chosen: replaced.chosen, used: replaced.used })}</StatusBanner>
        </div>
      )}
      {stale > 0 && <div className="mt-6"><StaleNotice failures={stale} onRefresh={refresh} /></div>}
      <div className="mt-8">{screens[step - 1]}</div>
    </>
  );
}

export function OnboardingFlow() {
  const t = useT();
  const { settings, error, stale, refresh, retry } = useSettings();
  if (settings) return <Flow settings={settings} stale={stale} refresh={refresh} />;
  if (error) return <LoadError message={error} onRetry={retry} />;
  return (
    <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-4">
      <div className="h-2 bg-rule" />
      <div className="mt-10 h-12 w-3/4 bg-rule" />
      <div className="h-40 surface" />
    </div>
  );
}
