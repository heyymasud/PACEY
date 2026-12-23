import { SESSION_LABELS } from "../config/labels";
import type { HrRange, Session, SessionShape } from "../model/types";

/** "Tempo 60 menit"; istirahat tanpa durasi. */
export const describeSession = ({ kind, durationMin }: SessionShape) => (durationMin > 0 ? `${SESSION_LABELS[kind]} ${durationMin} menit` : SESSION_LABELS[kind]);

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...options });
  return (date: string) => formatter.format(new Date(`${date}T00:00:00Z`));
};

/** Tanggal lokal "YYYY-MM-DD" → "Selasa, 22 Desember". */
export const formatLongDate = format({ weekday: "long", day: "numeric", month: "long" });
/** → "Sel, 22 Des". */
export const formatShortDate = format({ weekday: "short", day: "numeric", month: "short" });

export const formatHrRange = ({ min, max }: HrRange) => (min === null ? `di bawah ${max + 1}` : `${min}–${max}`);

/** "2 × 10 menit di Zona 3"; blok tidak seragam: "10 + 8 menit di Zona 3". Kosong → null. */
export function formatBlocks(blocks: Session["blocks"]): string | null {
  const [first] = blocks;
  if (!first) return null;
  const uniform = blocks.every((block) => block.minutes === first.minutes);
  const minutes = uniform ? `${blocks.length} × ${first.minutes}` : blocks.map((block) => block.minutes).join(" + ");
  return `${minutes} menit di Zona ${first.zone}`;
}
