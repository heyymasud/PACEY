import type { T } from "@/shared/i18n";

const DAY_MS = 86_400_000;


/** Senin "2026-12-14" → "14–20 Desember". */
export function formatWeek(t: T, weekStart: string): string {
  const formatter = new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", day: "numeric", month: "long" });
  const monday = Date.parse(`${weekStart}T00:00:00Z`);
  return formatter.formatRange(monday, monday + 6 * DAY_MS).replace(/\s*–\s*/, (dash, at: number, text: string) => (/\d$/.test(text.slice(0, at)) ? "–" : " – "));
}
