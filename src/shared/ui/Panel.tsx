import type { ReactNode } from "react";

/** Judul bagian di tepi kiri layar, lalu isinya dalam satu kartu. Jarak antar bagian diatur pembungkusnya; jangan disarangkan. */
export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section>
      {title && <h2 className="mb-3 type-heading">{title}</h2>}
      <div className="surface overflow-hidden px-5 py-4">{children}</div>
    </section>
  );
}
