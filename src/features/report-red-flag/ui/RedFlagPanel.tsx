"use client";

import { useEffect, useRef } from "react";
import { StatusBanner } from "@/shared/ui";
import { EmergencyNumbers } from "./EmergencyNumbers";
import { useT } from "@/shared/i18n";

/** Bendera merah (BR-SAF-03): tidak bisa ditutup atau diabaikan. */
export function RedFlagPanel({ takesFocus = false }: { takesFocus?: boolean }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!takesFocus) return;
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [takesFocus]);
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <StatusBanner tone="bahaya" title={t("Hentikan latihan sekarang")}>
        <p className="text-lg">{t("Gejala yang kamu laporkan perlu diperiksa segera.")}</p>
        <div className="my-4"><EmergencyNumbers /></div>
        <p className="text-lg">{t("Jangan gowes sendirian atau menyetir. Minta orang di dekatmu menemani.")}</p>
        <p className="mt-2 text-lg">{t("Programmu dikunci sampai dokter mengizinkan.")}</p>
      </StatusBanner>
    </div>
  );
}
