import { type SelectHTMLAttributes, useId } from "react";
import { LABEL_CLASS } from "./label-class";

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "className"> & {
  label: string;
  error?: string;
  options: readonly { value: string; label: string }[];
};

export function SelectField({ label, error, options, ...select }: SelectFieldProps) {
  const id = useId();
  return (
    <div className="border border-rule bg-field px-4 pt-3 pb-2 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ink [&+&]:border-t-0">
      <label htmlFor={id} className={`block ${LABEL_CLASS}`}>{label}</label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-galat` : undefined}
        className="mt-1 -ml-1 h-11 w-full min-w-0 bg-field font-data text-2xl font-semibold text-ink outline-none"
        {...select}
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error && <p id={`${id}-galat`} className="pb-1 text-sm text-danger">{error}</p>}
    </div>
  );
}
