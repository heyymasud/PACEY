"use client";

import type { LucideIcon } from "lucide-react";
import { useT } from "../i18n";

type TapChoiceProps<T extends string> = {
  options: { value: T; label: string; icon: LucideIcon }[];
  chosen: T | null;
  onChoose: (value: T) => void;
};

/** Labelnya diterjemahkan di sini, seperti ChoiceField. Pilihan 1 tap yang langsung tersimpan: empat sebaris, turun baris saat teks diperbesar. */
export function TapChoice<T extends string>({ options, chosen, onChoose }: TapChoiceProps<T>) {
  const t = useT();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-2 sm:gap-3">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={chosen === value}
          onClick={() => onChoose(value)}
          className="key flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-control px-0.5 py-2 text-sm leading-tight font-semibold transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px motion-reduce:hover:underline aria-pressed:picked forced-colors:aria-pressed:outline-4"
        >
          <Icon aria-hidden size={24} className="shrink-0" />{t(label)}
        </button>
      ))}
    </div>
  );
}
