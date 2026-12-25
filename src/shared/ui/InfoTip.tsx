"use client";

import { type ReactNode, useId, useState } from "react";
import { LABEL_CLASS } from "./label-class";
import { useT } from "../i18n";

/** Nama awam + tombol "?" yang membuka istilah teknis dan penjelasannya di tempat (NFR-USA-02, FR-DSB-03). */
export function InfoTip({ label, term, heading: Label = "span", children }: { label: string; term: string; /** Bila labelnya judul bagian. */ heading?: "span" | "h2" | "h3"; children: ReactNode }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <div className="flex flex-wrap items-center">
        <Label className={`min-w-0 wrap-anywhere ${LABEL_CLASS}`}>{label}</Label>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t("Apa itu {label}?", { label })}
          className="-my-3 -mr-3 flex size-11 shrink-0 items-center justify-center text-muted hover:text-ink"
        >
          <span aria-hidden className="flex size-5 items-center justify-center rounded-full border border-current text-xs font-semibold">?</span>
        </button>
      </div>
      <p id={panelId} hidden={!open} className="mt-2 max-w-prose border-t border-rule pt-2 text-base text-ink">
        <strong className="font-semibold">{term}.</strong> {children}
      </p>
    </div>
  );
}
