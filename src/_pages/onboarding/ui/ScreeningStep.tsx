"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Settings } from "@/entities/athlete";
import { Button, StatusBanner } from "@/shared/ui";
import { ScreeningForm } from "./ScreeningForm";
import { useT } from "@/shared/i18n";

type ScreeningStepProps = { settings: Settings; clearance: ReactNode; refresh: () => Promise<boolean>; onNext: () => void };

/** Belum diisi → kuesioner. Sudah → hasilnya; isi ulang tidak membuka kunci (brief onboarding § 4). */
export function ScreeningStep({ settings, clearance, refresh, onNext }: ScreeningStepProps) {
  const t = useT();
  const [refilling, setRefilling] = useState(false);
  const [submitted, setSubmitted] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  // Kuesioner diganti hasilnya di tempat: bawa fokus & gulir ke hasil.
  useEffect(() => {
    if (submitted > 0) resultRef.current?.focus();
  }, [submitted]);
  if (!settings.screening || refilling) {
    return (
      <ScreeningForm
        submitLabel={t("Lanjut")}
        onDone={async (result) => {
          if (!(await refresh())) return;
          setRefilling(false);
          setSubmitted((n) => n + 1);
          if (result === "aman" && !settings.locked) onNext();
        }}
      />
    );
  }
  return (
    <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-6 outline-none">
      {clearance ?? (
        <StatusBanner tone="info" title={t("Cek kesehatan sudah diisi")}>{settings.screening.result === "aman" ? t("Tidak ada jawaban yang perlu izin dokter.") : t("Izin dokter sudah dicatat.")}</StatusBanner>
      )}
      {clearance ? <Button onClick={onNext}>{t("Lanjut, program tetap dikunci")}</Button> : <Button variant="utama" onClick={onNext}>{t("Lanjut")}</Button>}
      <Button variant="teks" className="self-start" onClick={() => setRefilling(true)}>{t("Isi ulang cek kesehatan")}</Button>
    </div>
  );
}
