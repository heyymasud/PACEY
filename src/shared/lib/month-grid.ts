const iso = (date: Date) => date.toISOString().slice(0, 10);

/** Sel satu bulan mulai Senin; null = sebelum tanggal 1. `month` = "2027-01". */
export function monthGrid(month: string): (string | null)[] {
  const first = new Date(`${month}-01T00:00:00Z`);
  const blanks = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: blanks }, () => null);
  for (const day = first; iso(day).startsWith(month); day.setUTCDate(day.getUTCDate() + 1)) cells.push(iso(day));
  return cells;
}

export function shiftMonth(month: string, by: number): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return iso(date).slice(0, 7);
}
