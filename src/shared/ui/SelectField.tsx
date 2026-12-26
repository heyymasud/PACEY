"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useT } from "../i18n";
import { PickerField } from "./PickerField";

type SelectFieldProps<T extends string> = { label: string; error?: string; options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void };

/** Satu pilihan dari daftar pendek. Labelnya diterjemahkan di sini. */
export function SelectField<T extends string>({ label, error, options, value, onChange }: SelectFieldProps<T>) {
  const t = useT();
  const picked = options.find((option) => option.value === value);
  return (
    <PickerField label={label} text={picked ? t(picked.label) : t("Pilih")} error={error} icon={ChevronsUpDown}>
      {(done) => (
        <ul className="divide-y divide-rule">
          {options.map((option) => (
            <li key={option.value}>
              <button type="button" aria-pressed={option.value === value} onClick={() => { onChange(option.value); done(); }} className="-mx-3 flex min-h-13 w-[calc(100%+1.5rem)] items-center justify-between gap-3 rounded-control px-3 text-left text-lg transition-colors hover:bg-ink/5 active:bg-ink/10 aria-pressed:font-bold aria-pressed:text-mark">
                {t(option.label)}{option.value === value && <Check aria-hidden size={22} strokeWidth={2.8} className="shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </PickerField>
  );
}
