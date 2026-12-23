import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type CollapsibleProps = { title: string; note: string; open: boolean; onToggle: (open: boolean) => void; children: ReactNode };

/** Barisnya akan hilang dari kelompok ini: fokus pindah ke judul supaya tidak lepas ke awal halaman. */
export const focusTitle = (button: HTMLElement) => button.closest("details")?.querySelector("summary")?.focus();

/** Kelompok yang bisa dibuka/tutup. */
export function Collapsible({ title, note, open, onToggle, children }: CollapsibleProps) {
  return (
    <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)} className="group">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 border border-rule bg-field px-4 py-2.5 focus-visible:-outline-offset-4">
        <span className="min-w-0 wrap-anywhere">
          <span className="block text-lg leading-tight font-semibold [summary:hover_&]:underline">{title}</span>
          <span className="mt-0.5 line-clamp-2 text-base text-muted">{note}</span>
        </span>
        <ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" />
      </summary>
      <div className="-mt-px">{children}</div>
    </details>
  );
}
