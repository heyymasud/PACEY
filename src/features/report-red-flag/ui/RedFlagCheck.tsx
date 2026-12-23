"use client";

import { useEffect, useRef } from "react";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { reportRedFlag } from "../api/report-red-flag";
import { SYMPTOMS } from "../config/symptoms";
import { EmergencyHint } from "./EmergencyHint";

/** Pesan yang mungkin menyebut gejala darurat ditahan sampai dijawab; coach belum membacanya (keputusan pemilik 2026-12-23). */
export function RedFlagCheck({ onConfirmed, onDenied }: { onConfirmed: () => void; onDenied: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);
  const { pending, submit, message } = useSubmit(async () => {
    await reportRedFlag(["dikonfirmasi"]);
    onConfirmed();
  });
  return (
    <section className="border-4 border-ink bg-field px-4 py-4">
      <h2 ref={titleRef} tabIndex={-1} className="font-data text-2xl leading-tight font-semibold outline-none">Kamu sedang atau baru saja merasakan ini?</h2>
      <ul className="mt-2 list-disc pl-5 text-lg">{SYMPTOMS.map(({ value, label }) => <li key={value}>{label}</li>)}</ul>
      <EmergencyHint />
      {message && <p role="alert" className="mt-3 text-danger">{message}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={submit} pendingLabel={pending && "Mengirim…"} className="bg-ink text-ground">Ya, aku merasakannya</Button>
        <Button onClick={onDenied} disabled={pending}>Tidak</Button>
      </div>
    </section>
  );
}
