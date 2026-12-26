"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { ChoiceField, FormActions } from "@/shared/ui";
import { reportRedFlag, type Symptom } from "../api/report-red-flag";
import { SYMPTOMS } from "../config/symptoms";
import { EmergencyHint } from "./EmergencyHint";
import { useT } from "@/shared/i18n";

/** Pilihan gejala darurat (BR-SAF-03). */
export function RedFlagForm({ onReported }: { /** Laporannya sudah tersimpan. */ onReported: () => Promise<unknown> }) {
  const t = useT();
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    if (symptoms.length === 0) throw new Error(t("Pilih yang kamu rasakan dulu."));
    await reportRedFlag(symptoms);
    await onReported();
  });
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <EmergencyHint />
      <div className="w-full"><ChoiceField multiple legend={t("Yang kamu rasakan")} options={SYMPTOMS} value={symptoms} onChange={setSymptoms} /></div>
      <p className="max-w-prose text-lg">{t("Programmu akan dikunci sampai dokter mengizinkan.")}</p>
      <FormActions submitLabel={t("Kirim laporan")} pendingLabel={t("Mengirim…")} failTitle={t("Laporan belum terkirim")} pending={pending} message={message} />
    </form>
  );
}
