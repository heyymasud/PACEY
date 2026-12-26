"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { BrandMark, ICON_BUTTON_CLASS } from "@/shared/ui";
import { useT } from "@/shared/i18n";

type StepHeaderProps = { step: number; total: number; title: string; intro: string; onBack?: () => void };

export function StepHeader({ step, total, title, intro, onBack }: StepHeaderProps) {
  const t = useT();
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Layar berganti tanpa pindah halaman: pembaca layar dan gulir harus mulai dari judul baru.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <header>
      <div className="flex min-h-11.5 items-center justify-between gap-4">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label={t("Kembali")} title={t("Kembali")} className={ICON_BUTTON_CLASS}><ArrowLeft aria-hidden size={21} strokeWidth={2.4} /></button>
        ) : (
          <p className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><BrandMark />PACEY</p>
        )}
        <p className="text-sm text-muted">{t("Langkah {step} dari {total}", { step, total })}</p>
      </div>
      <div aria-hidden className="mt-4 flex gap-1.5">
        {Array.from({ length: total }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-accent" : "well"}`} />)}
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-8 type-display text-balance wrap-anywhere outline-none">{title}</h1>
      <p className="mt-3 max-w-prose text-base text-muted">{intro}</p>
    </header>
  );
}
