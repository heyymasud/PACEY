"use client";

import { type ReactNode, useId } from "react";
import { useT } from "../i18n";
import { LABEL_CLASS } from "./label-class";

type Option<T extends string> = { value: T; label: string; help?: string; disabled?: boolean; /** Tombol di ujung baris, di luar label. */ trailing?: ReactNode };

type ChoiceFieldProps<T extends string> = {
  legend: string;
  /** Legenda hanya untuk pembaca layar, bila judulnya sudah terlihat di luar. */
  hideLegend?: boolean;
  help?: string;
  error?: string;
  options: readonly Option<T>[];
  /** Radio: satu pilihan; checkbox: boleh beberapa. */
  multiple?: boolean;
  value: readonly T[];
  onChange: (value: T[]) => void;
};

/** Labelnya diterjemahkan di sini, jadi daftar pilihannya boleh konstanta modul. Pilihan radio/checkbox asli browser sebagai baris timbul; terpilih = tertekan bergaris emas + tanda di kontrolnya. */
export function ChoiceField<T extends string>({ legend, hideLegend = false, help, error, options, multiple = false, value, onChange }: ChoiceFieldProps<T>) {
  const t = useT();
  const id = useId();
  const describedBy = [error && `${id}-galat`, help && `${id}-bantuan`].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset className="min-w-0" aria-describedby={describedBy}>
      <legend className={hideLegend ? "sr-only" : `mb-2 ${LABEL_CLASS}`}>{legend}</legend>
      {help && <p id={`${id}-bantuan`} className="mb-2 text-sm text-muted">{help}</p>}
      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const checked = value.includes(option.value);
          const toggled = checked ? value.filter((v) => v !== option.value) : [...value, option.value];
          return (
            <div key={option.value} className="key flex rounded-control has-checked:picked">
              <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-control px-4 py-2.5 not-has-disabled:hover:underline has-disabled:cursor-not-allowed has-disabled:text-muted has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
                <input
                  type={multiple ? "checkbox" : "radio"}
                  name={id}
                  value={option.value}
                  checked={checked}
                  disabled={option.disabled}
                  aria-invalid={error ? true : undefined}
                  onChange={() => onChange(multiple ? toggled : [option.value])}
                  className="size-5 shrink-0 accent-mark outline-none"
                />
                <span className="min-w-0 wrap-anywhere">
                  <span className="block text-base leading-snug font-semibold">{t(option.label)}</span>
                  {option.help && <span className="mt-0.5 block text-sm text-muted">{t(option.help)}</span>}
                </span>
              </label>
              {option.trailing}
            </div>
          );
        })}
      </div>
      {error && <p id={`${id}-galat`} className="mt-1 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
