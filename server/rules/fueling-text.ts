// Kalimat fueling untuk chat: angkanya hanya dari rencana mesin aturan (BR-FUE-03, BR-FUE-06).
import type { FuelPlan } from "./fueling";

const portion = (value: number) => String(value).replace(".", ",");

export function describeFueling(next: { session: string; day: string; plan: FuelPlan } | null): string {
  if (!next) return "Rencana makan dan minum tampil di halaman Sesi begitu ada sesi berikutnya.";
  const { session, day, plan: { carbs, medical, drink } } = next;
  const intro = `Untuk ${session} hari ${day}`;
  if (medical) return `${intro}, minum sedikit-sedikit secara rutin; soal jumlah makan dan minum, ikuti saran doktermu.`;
  const sips = `minum beberapa teguk tiap ${drink.sipEveryMin.join("–")} menit`;
  if (!carbs) return `${intro}, cukup ${sips}.`;
  const amount = `${carbs.isMaximum ? "paling banyak" : "sekitar"} ${carbs.gPerHour} gram karbo per jam`;
  const items = carbs.carry.map(({ name, portions, portionDesc }) => `${name} ${portion(portions)} porsi (1 porsi = ${portionDesc})`).join(", ");
  return `${intro}, ${amount} dan ${sips}.${items ? ` Bawa: ${items}.` : ""}`;
}
