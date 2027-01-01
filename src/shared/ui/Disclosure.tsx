import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** Lipatan di dasar kartu (Panel): isinya baru tampil setelah barisnya ditekan. Selalu tertutup saat layar dibuka. */
export function Disclosure({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <details id={id} className="group/lipat -mx-5 mt-3 -mb-4 scroll-mt-4 border-t border-rule">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 rounded-control px-5 py-2.5 text-lg font-semibold hover:underline focus-visible:-outline-offset-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 wrap-anywhere">{label}</span><ChevronDown aria-hidden size={22} className="shrink-0 transition-transform group-open/lipat:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="px-5 pt-1 pb-4">{children}</div>
    </details>
  );
}
