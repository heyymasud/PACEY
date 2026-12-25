"use client";

import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "@/shared/ui";
import { useT } from "@/shared/i18n";

type SettingsRowProps = { title: string; summary: string; saved: string | null; open: boolean; onToggle: () => void; children: ReactNode };

/** Satu bagian: ringkasan + "Ubah" yang membuka formulir di tempat. Fokus ikut masuk ke formulir dan kembali saat ditutup. */
export function SettingsRow({ title, summary, saved, open, onToggle, children }: SettingsRowProps) {
  const t = useT();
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
    <div className="border-t border-rule px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <div className="min-w-[min(100%,10rem)] flex-1 wrap-anywhere">
          <h3 className="text-lg leading-tight font-bold">{title}</h3>
          <p className="mt-1 text-base text-muted">{summary}</p>
          <p role="status" className="mt-2 text-base font-semibold empty:hidden">{saved && <><Check aria-hidden size={20} className="mr-1.5 inline align-text-bottom" />{saved}</>}</p>
        </div>
        <div ref={buttonRef} className="shrink-0">
          <Button variant="teks" onClick={onToggle} aria-expanded={open} aria-controls={panelId} aria-label={`${open ? t("Tutup") : t("Ubah")} ${title}`}>{open ? t("Tutup") : t("Ubah")}</Button>
        </div>
      </div>
      <div id={panelId} ref={panelRef} tabIndex={-1} hidden={!open} className="mt-4 mb-2 outline-none">{open && children}</div>
    </div>
  );
}

/** Bagian yang punya halaman sendiri. */
export function SettingsLink({ href, title, summary }: { href: string; title: string; summary: string }) {
  return (
    <Link href={href} className="group flex items-center justify-between gap-4 border-t border-rule px-5 py-4 focus-visible:-outline-offset-4">
      <span className="min-w-0 wrap-anywhere">
        <span className="block text-lg leading-tight font-bold group-hover:underline">{title}</span>
        <span className="mt-1 block text-base text-muted">{summary}</span>
      </span>
      <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
    </Link>
  );
}

export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface">
      <h2 className="px-5 py-4 type-heading">{title}</h2>
      {children}
    </section>
  );
}
