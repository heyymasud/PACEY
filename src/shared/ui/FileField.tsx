"use client";

import { FileCheck2, FileUp } from "lucide-react";
import { useId } from "react";
import { LABEL_CLASS } from "./label-class";
import { useT } from "../i18n";

type FileFieldProps = { label: string; accept: string; file: File | null; onPick: (file: File | null) => void; help?: string; error?: string };

/** Pemilih file: seluruh barisnya bisa ditekan, dan nama filenya tampil setelah dipilih. Input aslinya tetap ada untuk keyboard dan pembaca layar. */
export function FileField({ label, accept, file, onPick, help, error }: FileFieldProps) {
  const t = useT();
  const id = useId();
  const Icon = file ? FileCheck2 : FileUp;
  return (
    <div>
      <label className="key flex min-h-18 cursor-pointer items-center gap-3.5 rounded-control px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px">
        <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${file ? "accent-fill" : "well"}`}><Icon size={21} strokeWidth={2.2} /></span>
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className={`block ${LABEL_CLASS}`}>{label}</span>
          <span className="block text-lg leading-tight font-bold">{file ? file.name : t("Pilih file")}</span>
        </span>
        <input
          type="file" accept={accept} className="sr-only" aria-invalid={error ? true : undefined} aria-describedby={[error && `${id}-galat`, help && `${id}-bantuan`].filter(Boolean).join(" ") || undefined}
          onChange={(event) => { onPick(event.target.files?.[0] ?? null); event.target.value = ""; /* file yang sama boleh dipilih lagi setelah diperbaiki */ }}
        />
      </label>
      {error && <p id={`${id}-galat`} role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      {help && <p id={`${id}-bantuan`} className="mt-2 text-sm text-muted">{help}</p>}
    </div>
  );
}
