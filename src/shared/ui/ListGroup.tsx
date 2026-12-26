import { Children, type ReactNode } from "react";

/** Judul bagian, lalu kartu berisi baris-baris (ListRow) dengan garis yang mulai dari teksnya. */
export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section>
      {title && <h2 className="mb-3 type-heading">{title}</h2>}
      <ul className="surface overflow-hidden">{Children.toArray(children).map((row, i) => <li key={i} className="relative not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-17 not-first:before:border-t not-first:before:border-rule">{row}</li>)}</ul>
    </section>
  );
}
