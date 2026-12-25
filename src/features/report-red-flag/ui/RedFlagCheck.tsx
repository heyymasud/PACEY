"use client";

import { useEffect, useRef } from "react";
import { useSubmit } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { reportRedFlag } from "../api/report-red-flag";
import { SYMPTOMS } from "../config/symptoms";
import { EmergencyHint } from "./EmergencyHint";
import { useT } from "@/shared/i18n";

/** Pesan yang mungkin menyebut gejala darurat ditahan sampai dijawab; coach belum membacanya (keputusan pemilik 2026-12-23). */
export function RedFlagCheck({ onConfirmed, onDenied }: { onConfirmed: () => void; onDenied: () => void }) {
  const t = useT();
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Judul sampai kedua tombolnya harus terlihat, bukan hanya judul yang terfokus.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "start" });
  }, []);
  const { pending, submit, message } = useSubmit(async () => {
    await reportRedFlag(["dikonfirmasi"]);
    onConfirmed();
  });
  return (
    <section className="glass p-5">
      <h2 ref={titleRef} tabIndex={-1} className="type-heading scroll-mt-[calc(3rem+104px+env(safe-area-inset-top))] outline-none">{t("Kamu sedang atau baru saja merasakan ini?")}</h2>
      <ul className="mt-2 list-disc pl-5 text-lg">{SYMPTOMS.map(({ value, label }) => <li key={value}>{t(label)}</li>)}</ul>
      <div className="mt-4"><EmergencyHint /></div>
      {message && <p role="alert" className="mt-3 text-danger">{message}</p>}
      <div className="mt-4 flex flex-col gap-3">
        <Button onClick={submit} variant="utama" pendingLabel={pending && t("Mengirim…")}>{t("Ya, aku merasakannya")}</Button>
        <Button onClick={onDenied} disabled={pending}>{t("Tidak")}</Button>
      </div>
    </section>
  );
}
