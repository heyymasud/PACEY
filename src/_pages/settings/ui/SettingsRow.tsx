"use client";

import { Check } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "@/shared/ui";

type SettingsRowProps = { title: string; summary: string; saved: string | null; open: boolean; onToggle: () => void; children: ReactNode };

/** Satu bagian: ringkasan + "Ubah" yang membuka formulir di tempat. Fokus ikut masuk ke formulir dan kembali saat ditutup. */
export function SettingsRow({ title, summary, saved, open, onToggle, children }: SettingsRowProps) {
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    if (open) panelRef.current?.focus();
    // Hanya bila fokus hilang bersama formulirnya; membuka baris lain tidak boleh merebut fokus.
    else if (document.activeElement === document.body) buttonRef.current?.querySelector("button")?.focus();
  }, [open]);
  return (
    <section className="border border-rule bg-field px-4 py-3 [&+&]:border-t-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 wrap-anywhere">
          <h2 className="font-data text-2xl leading-tight font-semibold">{title}</h2>
          <p className="mt-1 text-base text-muted">{summary}</p>
          <p role="status" className="mt-2 text-base font-semibold empty:hidden">{saved && <><Check aria-hidden size={20} className="mr-1.5 inline align-text-bottom" />{saved}</>}</p>
        </div>
        <div ref={buttonRef} className="shrink-0">
          <Button variant="teks" onClick={onToggle} aria-expanded={open} aria-controls={panelId} aria-label={`${open ? "Tutup" : "Ubah"} ${title}`}>{open ? "Tutup" : "Ubah"}</Button>
        </div>
      </div>
      <div id={panelId} ref={panelRef} tabIndex={-1} hidden={!open} className="mt-4 mb-2 outline-none">{open && children}</div>
    </section>
  );
}
