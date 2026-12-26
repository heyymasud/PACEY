import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type CollapsibleProps = { title: string; icon: LucideIcon; note: string; open: boolean; onToggle: (open: boolean) => void; children: ReactNode };

/** Barisnya akan hilang dari kelompok ini: fokus pindah ke judul supaya tidak lepas ke awal halaman. */
export const focusTitle = (button: HTMLElement) => button.closest("details")?.querySelector("summary")?.focus();

/** Kelompok yang bisa dibuka/tutup. */
export function Collapsible({ title, icon: Icon, note, open, onToggle, children }: CollapsibleProps) {
  return (
    <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)} className="group">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 surface px-5 py-3 focus-visible:-outline-offset-4">
        <span aria-hidden className="well grid size-11 shrink-0 place-items-center rounded-full max-[18.5rem]:hidden"><Icon size={22} /></span>
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className="block text-lg leading-tight font-semibold [summary:hover_&]:underline">{title}</span>
          <span className="mt-0.5 line-clamp-2 text-sm text-muted">{note}</span>
        </span>
        <ChevronDown aria-hidden size={24} className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
