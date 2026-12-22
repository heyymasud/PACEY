/** Tahun lahir yang diterima server/profile/schema.ts (pasti ≥18, maksimal 100 tahun), terbaru dulu. */
export function birthYears(currentYear: number): string[] {
  return Array.from({ length: 82 }, (_, i) => String(currentYear - 19 - i));
}

/** Saring dari potongan tahun ("90" → 1990); isian kosong atau tahun utuh → semua, supaya bisa memilih ulang. */
export function matchYears(years: string[], text: string): string[] {
  const query = text.trim();
  return years.includes(query) ? years : years.filter((year) => year.includes(query));
}
