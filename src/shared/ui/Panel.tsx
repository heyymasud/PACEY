import type { ReactNode } from "react";

/** Kartu timbul. Jarak antar kartu diatur pembungkusnya; jangan disarangkan. */
export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="surface px-5 py-4">
      {title && <h2 className="mb-2 type-heading">{title}</h2>}
      {children}
    </section>
  );
}
