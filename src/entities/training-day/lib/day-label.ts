import { formatLongDate } from "./format";
import type { T } from "@/shared/i18n";
import { formatTime } from "@/shared/lib";

const pad = (part: number) => String(part).padStart(2, "0");
/** "YYYY-MM-DD" menurut jam HP. */
export const localDay = (at: Date) => `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;

/** "Hari ini", "Kemarin", "Selasa, 22 Desember", atau "Selasa, 22 Desember 2025" untuk tahun lain. */
export function dayLabel(t: T, day: string, now: Date): string {
  if (day === localDay(now)) return t("Hari ini");
  if (day === localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return t("Kemarin");
  const year = day.slice(0, 4);
  return year === String(now.getFullYear()) ? formatLongDate(t, day) : `${formatLongDate(t, day)} ${year}`;
}

/** Jam menurut HP, "19.12" atau "19:12". */
export function clockOf(t: T, createdAt: string): string {
  const at = new Date(createdAt);
  return formatTime(t, `${pad(at.getHours())}:${pad(at.getMinutes())}`);
}
