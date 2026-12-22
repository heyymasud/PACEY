"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { LINK_CLASS } from "@/shared/ui";

type StepHeaderProps = { step: number; total: number; title: string; intro: string; onBack?: () => void };

export function StepHeader({ step, total, title, intro, onBack }: StepHeaderProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Layar berganti tanpa pindah halaman: pembaca layar dan gulir harus mulai dari judul baru.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <header>
      <div className="flex min-h-11 items-center justify-between gap-4">
        {onBack ? (
          <button type="button" onClick={onBack} className={`${LINK_CLASS} -ml-2 gap-1 px-2 font-medium`}>
            <ArrowLeft aria-hidden size={20} />Kembali
          </button>
        ) : (
          <span className="font-data text-2xl font-bold">PACEY</span>
        )}
        <p className="text-base text-muted">Langkah {step} dari {total}</p>
      </div>
      <div aria-hidden className="mt-2 flex gap-1">
        {Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 flex-1 border border-ink ${i < step ? "bg-ink" : ""}`} />)}
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-8 font-data text-[min(3rem,13vw)] leading-none font-bold tracking-tight text-balance wrap-anywhere outline-none">{title}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">{intro}</p>
    </header>
  );
}
