/** Garis antarbaris sejenis di dalam kartu, mulai dari teksnya. Dipasang di `<li>`. */
const LINE = "relative not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:border-t not-first:before:border-rule";
/** Baris berikon (ListRow). */
export const ICON_LINE_CLASS = `${LINE} not-first:before:left-17`;
/** Baris tanpa ikon. */
export const TEXT_LINE_CLASS = `${LINE} not-first:before:left-5`;
