"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField } from "@/shared/ui";
import { reportRedFlag, type Symptom } from "../api/report-red-flag";
import { SYMPTOMS } from "../config/symptoms";
import { EmergencyHint } from "./EmergencyHint";

type RedFlagFormProps = { /** Laporannya sudah tersimpan. */ onReported: () => Promise<unknown>; /** Laporannya TIDAK tersimpan. */ onFailed?: () => void };

/** Pilihan gejala darurat (BR-SAF-03). */
export function RedFlagForm({ onReported, onFailed }: RedFlagFormProps) {
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const { pending, submit, message } = useSubmit(async () => {
    if (symptoms.length === 0) throw new Error("Pilih yang kamu rasakan dulu.");
    await reportRedFlag(symptoms).catch((error: unknown) => { onFailed?.(); throw error; });
    await onReported();
  });
  return (
    <form onSubmit={submit} className="mt-4 flex flex-col items-start gap-4">
      <EmergencyHint />
      <div className="w-full"><ChoiceField multiple legend="Yang kamu rasakan" options={SYMPTOMS} value={symptoms} onChange={setSymptoms} /></div>
      <p className="max-w-prose text-lg">Programmu akan dikunci sampai dokter mengizinkan.</p>
      {message && <p role="alert" className="text-danger">{message}</p>}
      <Button type="submit" variant="utama" pendingLabel={pending && "Mengirim…"}>Kirim laporan</Button>
    </form>
  );
}
