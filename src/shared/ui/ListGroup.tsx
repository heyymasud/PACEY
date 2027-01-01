import { Children, type ReactNode } from "react";
import { ICON_LINE_CLASS } from "./line-class";

/** Judul bagian, lalu kartu berisi baris-baris (ListRow) dengan garis yang mulai dari teksnya. */
export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section>
      {title && <h2 className="mb-3 type-heading">{title}</h2>}
      <ul className="surface overflow-hidden">{Children.toArray(children).map((row, i) => <li key={i} className={ICON_LINE_CLASS}>{row}</li>)}</ul>
    </section>
  );
}
