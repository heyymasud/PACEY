"use client";

import { type ReactNode, useState } from "react";
import { LABEL_CLASS } from "./label-class";
import { Sheet } from "./Sheet";
import { useT } from "../i18n";

/** Nama awam + tombol "?" yang membuka lembar berisi istilah teknis dan penjelasannya (NFR-USA-02, FR-DSB-03). */
export function InfoTip({ label, term, heading: Label = "span", children }: { label: string; term: string; /** Bila labelnya judul bagian. */ heading?: "span" | "h2" | "h3"; children: ReactNode }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center">
      <Label className={`min-w-0 wrap-anywhere ${LABEL_CLASS}`}>{label}</Label>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={t("Apa itu {label}?", { label })} className="-my-3 -mr-3 -ml-2 flex size-11 shrink-0 items-center justify-center text-muted hover:text-ink">
        <span aria-hidden className="flex size-5 items-center justify-center rounded-full border border-current text-xs font-semibold">?</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={label} subtitle={term === label ? undefined : term}><p className="max-w-prose text-ink">{children}</p></Sheet>
    </div>
  );
}
