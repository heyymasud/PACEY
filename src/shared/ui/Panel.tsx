import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Judul bagian di tepi kiri layar, lalu isinya dalam satu kartu. Jarak antar bagian diatur pembungkusnya; jangan disarangkan. `label`: nama bagian bila judulnya sudah ada di luar. */
export function Panel({ title, label, children }: { title?: string; label?: string; children: ReactNode }) {
  return (
    <section aria-label={label}>
      {title && <h2 className="mb-3 type-heading">{title}</h2>}
      <div className="surface overflow-hidden px-5 py-4">{children}</div>
    </section>
  );
}

/** Bagian di dalam kartu, dipisah garis selebar kartu: catatan, sumber, atau angka lain dari topik yang sama. */
export function PanelPart({ children }: { children: ReactNode }) {
  return <div className="-mx-5 border-rule px-5 not-first:mt-3.5 not-first:border-t not-first:pt-3">{children}</div>;
}

/** Baris terakhir kartu yang membuka layar lain. `isAccent`: tautan utama layarnya. */
export function PanelLink({ href, isAccent = false, children }: { href: string; isAccent?: boolean; children: ReactNode }) {
  return <Link href={href} className={`-mx-5 mt-3.5 flex min-h-13 items-center justify-between gap-3 border-t border-rule px-5 py-2.5 text-lg font-semibold transition-colors last:-mb-4 hover:bg-ink/5 focus-visible:-outline-offset-4 active:bg-ink/10 [&+details]:mt-0 ${isAccent ? "text-mark" : ""}`}>{children}<ChevronRight aria-hidden size={20} className={`shrink-0 ${isAccent ? "" : "text-muted"}`} /></Link>;
}
