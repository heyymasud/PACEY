import { formatLongDate } from "./format";

const pad = (part: number) => String(part).padStart(2, "0");
/** "YYYY-MM-DD" menurut jam HP. */
export const localDay = (at: Date) => `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;

/** "Hari ini", "Kemarin", "Selasa, 22 Desember", atau "Selasa, 22 Desember 2025" untuk tahun lain. */
export function dayLabel(day: string, now: Date): string {
  if (day === localDay(now)) return "Hari ini";
  if (day === localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return "Kemarin";
  const year = day.slice(0, 4);
  return year === String(now.getFullYear()) ? formatLongDate(day) : `${formatLongDate(day)} ${year}`;
}

/** Jam menurut HP, "19.12". */
export function clockOf(createdAt: string): string {
  const at = new Date(createdAt);
  return `${pad(at.getHours())}.${pad(at.getMinutes())}`;
}
