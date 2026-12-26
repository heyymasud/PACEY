"use client";

import { useEffect, useState } from "react";
import { useT } from "@/shared/i18n";

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;
/** Batas yang dijanjikan ke pengguna. */
const EXPECTED_S = 60;

/** Menunggu program pertama: satu putaran = satu menit yang dijanjikan, dengan detik yang benar-benar berjalan. */
export function ComposingDial() {
  const t = useT();
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const isLate = seconds >= EXPECTED_S;
  return (
    <section className="surface flex flex-col items-center px-5 py-6 text-center">
      <div aria-hidden className="relative grid size-40 place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90">
          <circle cx={60} cy={60} r={RADIUS} fill="none" strokeWidth={10} className="stroke-ink/10" />
          <circle cx={60} cy={60} r={RADIUS} fill="none" strokeWidth={10} strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - Math.min(seconds + 1, EXPECTED_S) / EXPECTED_S)} className="stroke-zone-2 transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none" />
        </svg>
        <p><span className="block text-4xl leading-none font-extrabold tabular-nums">{seconds}</span><span className="text-sm text-muted">{t("detik")}</span></p>
      </div>
      <p role="status" className="mt-4 text-lg font-semibold">{isLate ? t("Sedikit lebih lama dari biasanya. Tetap di layar ini.") : t("Coach sedang menyusun. Bisa sampai satu menit.")}</p>
    </section>
  );
}
