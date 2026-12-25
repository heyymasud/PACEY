"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { LINK_CLASS, TITLE_CLASS } from "@/shared/ui";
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
      <div className="flex min-h-11 items-center justify-between gap-4">
        {onBack ? (
          <button type="button" onClick={onBack} className={`${LINK_CLASS} -ml-2 gap-1 px-2 font-medium`}>
            <ArrowLeft aria-hidden size={20} />{t("Kembali")}
          </button>
        ) : (
          <span className="type-heading">PACEY</span>
        )}
        <p className="text-base text-muted">{t("Langkah {step} dari {total}", { step, total })}</p>
      </div>
      <div aria-hidden className="mt-2 flex gap-1">
        {Array.from({ length: total }, (_, i) => <span key={i} className={`h-2.5 flex-1 rounded-full ${i < step ? "bg-accent" : "well"}`} />)}
      </div>
      <h1 ref={headingRef} tabIndex={-1} className={`mt-8 text-balance wrap-anywhere outline-none ${TITLE_CLASS}`}>{title}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">{intro}</p>
    </header>
  );
}
