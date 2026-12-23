"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, StatusBanner } from "@/shared/ui";
import { confirmClearance } from "../api/confirm-clearance";

/** Program terkunci (BR-PRG-12): saran ke dokter dan satu-satunya jalan membukanya (AC-ONB-02, EC-SAF-02). */
export function DoctorClearance({ onCleared }: { onCleared: () => Promise<unknown> }) {
  const [allowed, setAllowed] = useState(false);
  const { pending, submit, message } = useSubmit(async () => {
    await confirmClearance();
    await onCleared();
  });
  return (
    <StatusBanner tone="istirahat" title="Program dikunci dulu">
      <p>Konsultasikan ke dokter sebelum mulai latihan. Setelah diizinkan, centang di bawah untuk membuka program.</p>
      <form onSubmit={submit} className="mt-3 flex flex-col items-start gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-lg font-semibold">
          <input type="checkbox" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} className="size-6 shrink-0 accent-ink" />
          Saya sudah diizinkan dokter
        </label>
        {message && <p role="alert" className="text-danger">{message}</p>}
        <Button type="submit" disabled={!allowed} pendingLabel={pending && "Membuka…"}>Buka program</Button>
        <p className="text-base text-muted">Keputusan ini tanggung jawabmu; tanggalnya dicatat. PACEY bukan layanan medis.</p>
      </form>
    </StatusBanner>
  );
}
