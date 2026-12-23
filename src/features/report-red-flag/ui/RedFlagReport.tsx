"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ChoiceField } from "@/shared/ui";
import { reportRedFlag, type Symptom } from "../api/report-red-flag";
import { SYMPTOMS } from "../config/symptoms";
import { EmergencyHint } from "./EmergencyHint";
import { RedFlagPanel } from "./RedFlagPanel";

/** Lapor gejala darurat tanpa mengetik (BR-SAF-03). `onReported` memuat ulang layarnya. */
export function RedFlagReport({ onReported }: { onReported: () => Promise<unknown> }) {
  const [open, setOpen] = useState(false);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [isReported, setReported] = useState(false);
  const { pending, submit, message } = useSubmit(async () => {
    if (symptoms.length === 0) throw new Error("Pilih yang kamu rasakan dulu.");
    await reportRedFlag(symptoms);
    setReported(true); // tampil tanpa menunggu layar dimuat ulang
    await onReported();
  });
  if (isReported) return <RedFlagPanel takesFocus />;
  return (
    <div>
      <Button onClick={() => setOpen(!open)} aria-expanded={open} className="aria-expanded:bg-ink aria-expanded:text-ground">Lapor gejala darurat</Button>
      {open && (
        <form onSubmit={submit} className="mt-4 flex flex-col items-start gap-4">
          <div className="w-full"><ChoiceField multiple legend="Yang kamu rasakan" options={SYMPTOMS} value={symptoms} onChange={setSymptoms} /></div>
          <EmergencyHint />
          <p className="max-w-prose text-lg">Programmu akan dikunci sampai dokter mengizinkan.</p>
          {message && <p role="alert" className="text-danger">{message}</p>}
          <Button type="submit" pendingLabel={pending && "Mengirim…"}>Kirim laporan</Button>
        </form>
      )}
    </div>
  );
}
