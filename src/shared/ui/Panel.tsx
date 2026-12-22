import type { ReactNode } from "react";

/** Bidang data bergaris grid. Panel berurutan berbagi satu garis; jangan disarangkan. */
export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="border border-rule bg-field px-4 py-3 [&+&]:border-t-0">
      {title && <h2 className="mb-2 font-data text-2xl font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
