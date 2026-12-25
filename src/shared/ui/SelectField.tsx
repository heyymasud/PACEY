"use client";

import { type SelectHTMLAttributes, useId } from "react";
import { useT } from "../i18n";
import { LABEL_CLASS } from "./label-class";

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "className"> & {
  label: string;
  error?: string;
  options: readonly { value: string; label: string }[];
};

export function SelectField({ label, error, options, ...select }: SelectFieldProps) {
  const t = useT();
  const id = useId();
  return (
    <div className="field-box px-4 pt-2.5 pb-1 [&+&]:mt-3">
      <label htmlFor={id} className={`block ${LABEL_CLASS}`}>{label}</label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-galat` : undefined}
        className="-ml-1 h-11 w-full min-w-0 bg-ground text-lg font-semibold text-ink outline-none"
        {...select}
      >
        {options.map((option) => <option key={option.value} value={option.value}>{t(option.label)}</option>)}
      </select>
      {error && <p id={`${id}-galat`} className="pb-1 text-sm text-danger">{error}</p>}
    </div>
  );
}
