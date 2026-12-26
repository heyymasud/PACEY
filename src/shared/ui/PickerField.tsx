"use client";

import type { LucideIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { LABEL_CLASS } from "./label-class";
import { Sheet } from "./Sheet";

type PickerFieldProps = { label: string; /** Yang terpilih, sudah siap dibaca. */ text: string; error?: string; icon: LucideIcon; /** Isi lembarnya; panggil `done` setelah memilih. */ children: (done: () => void) => ReactNode };

/** Isian yang dipilih lewat lembar, bukan pemilih bawaan browser: tampilannya sama di semua perangkat. */
export function PickerField({ label, text, error, icon: Icon, children }: PickerFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  function done() {
    setOpen(false);
    document.getElementById(id)?.dispatchEvent(new Event("input", { bubbles: true })); // lembar berformulir di luarnya perlu tahu isiannya berubah
  }
  return (
    <div className="[&+&]:mt-3">
      <button id={id} type="button" aria-haspopup="dialog" aria-describedby={error ? `${id}-galat` : undefined} data-invalid={error ? true : undefined} onClick={() => setOpen(true)} className="field-box flex min-h-18 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-field">
        <span className="min-w-0 flex-1 wrap-anywhere"><span className={`block ${LABEL_CLASS}`}>{label}</span><span className="mt-1 block text-lg font-semibold">{text}</span></span>
        <Icon aria-hidden size={20} className="shrink-0 text-muted" />
      </button>
      {error && <p id={`${id}-galat`} className="mt-1 px-4 text-sm text-danger">{error}</p>}
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>{children(done)}</Sheet>
    </div>
  );
}
