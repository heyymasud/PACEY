import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from "react";
import { LABEL_CLASS } from "./label-class";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
  label: string;
  help?: string;
  error?: string;
  /** Tombol ikon di ujung field, mis. tampilkan kata sandi. */
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({ label, help, error, trailing, ref, ...input }: TextFieldProps) {
  const id = useId();
  const describedBy = [error && `${id}-galat`, help && `${id}-bantuan`].filter(Boolean).join(" ");
  return (
    <div className="field-box px-4 pt-2.5 pb-1 [&+&]:mt-3">
      <label htmlFor={id} className={`block ${LABEL_CLASS}`}>{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="h-11 min-w-0 flex-1 bg-transparent text-lg font-semibold text-ink outline-none"
          {...input}
        />
        {trailing}
      </div>
      {error && <p id={`${id}-galat`} className="pb-1 text-sm text-danger">{error}</p>}
      {help && <p id={`${id}-bantuan`} className="pb-1 text-sm text-muted">{help}</p>}
    </div>
  );
}
