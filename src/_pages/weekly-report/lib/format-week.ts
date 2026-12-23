const DAY_MS = 86_400_000;
const formatter = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "long" });

/** Senin "2026-12-14" → "14–20 Desember". */
export function formatWeek(weekStart: string): string {
  const monday = Date.parse(`${weekStart}T00:00:00Z`);
  return formatter.formatRange(monday, monday + 6 * DAY_MS).replace(/\s*–\s*/, (dash, at: number, text: string) => (/\d$/.test(text.slice(0, at)) ? "–" : " – "));
}
