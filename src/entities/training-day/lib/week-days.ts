const DAY_MS = 86_400_000;

/** Tujuh tanggal Senin sampai Minggu dari minggu yang memuat `date`. */
export function weekDates(date: string): string[] {
  const day = new Date(`${date}T00:00:00Z`);
  const monday = day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY_MS;
  return Array.from({ length: 7 }, (_, i) => new Date(monday + i * DAY_MS).toISOString().slice(0, 10));
}
