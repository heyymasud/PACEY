import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Label status: ikon dan teks wajib, tidak pernah warna saja (NFR-ACC-02). */
export function Badge({ icon: Icon, strong = false, children }: { icon: LucideIcon; strong?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${strong ? "accent-fill" : "well text-ink"}`}>
      <Icon aria-hidden size={16} className="shrink-0" />
      {children}
    </span>
  );
}
