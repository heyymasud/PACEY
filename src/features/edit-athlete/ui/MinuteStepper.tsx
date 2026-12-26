"use client";

import { Minus, Plus } from "lucide-react";
import { useRef } from "react";
import { MAX_MINUTES, MIN_MINUTES, STEP_MINUTES } from "../lib/schedule";
import { useT } from "@/shared/i18n";

const STEP_BUTTON = "key grid size-11 shrink-0 place-items-center rounded-full motion-safe:not-disabled:active:translate-y-px disabled:well disabled:text-muted";

/** Menit satu hari: − dan + per 15 menit, atau diketik langsung. Kosong = NaN sampai diisi lagi. */
export function MinuteStepper({ name, value, invalid, onChange }: { name: string; value: number; invalid: boolean; onChange: (minutes: number) => void }) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);
  /** Lewat input aslinya, supaya batas dan kelipatannya dari browser dan lembarnya tahu ada yang berubah. */
  function step(by: "stepUp" | "stepDown") {
    ref.current?.[by]();
    ref.current?.dispatchEvent(new Event("input", { bubbles: true }));
  }
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className={STEP_BUTTON} disabled={value <= MIN_MINUTES} onClick={() => step("stepDown")} aria-label={t("Kurangi menit {name}", { name })}><Minus aria-hidden size={18} strokeWidth={2.6} /></button>
      <label className="flex flex-col items-center">
        <span className="sr-only">{t("Maksimal {name}", { name })}</span>
        <input
          ref={ref} type="number" inputMode="numeric" aria-invalid={invalid || undefined} min={MIN_MINUTES} max={MAX_MINUTES} step={STEP_MINUTES} value={Number.isNaN(value) ? "" : value}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          className="h-7 w-13 appearance-none rounded-bit bg-transparent text-center text-lg leading-none font-bold text-ink [-moz-appearance:textfield] aria-invalid:text-danger aria-invalid:underline [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span aria-hidden className="text-xs leading-none text-muted">{t("menit")}</span>
      </label>
      <button type="button" className={STEP_BUTTON} disabled={value >= MAX_MINUTES} onClick={() => step("stepUp")} aria-label={t("Tambah menit {name}", { name })}><Plus aria-hidden size={18} strokeWidth={2.6} /></button>
    </div>
  );
}
