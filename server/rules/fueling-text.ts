// Kalimat fueling untuk chat: angkanya hanya dari rencana mesin aturan (BR-FUE-03, BR-FUE-06).
import { currentLanguage, t } from "../i18n";
import type { FuelPlan } from "./fueling";

const portion = (value: number) => (currentLanguage() === "en" ? String(value) : String(value).replace(".", ","));

export function describeFueling(next: { session: string; day: string; plan: FuelPlan } | null): string {
  if (!next) return t("Rencana makan dan minum tampil di halaman Sesi begitu ada sesi berikutnya.");
  const { session, day, plan: { carbs, medical, drink } } = next;
  const intro = t("Untuk {session} hari {day}", { session, day });
  if (medical) return t("{intro}, minum sedikit-sedikit secara rutin; soal jumlah makan dan minum, ikuti saran doktermu.", { intro });
  const sips = t("minum beberapa teguk tiap {minutes} menit", { minutes: drink.sipEveryMin.join("–") });
  if (!carbs) return t("{intro}, cukup {sips}.", { intro, sips });
  const amount = t(carbs.isMaximum ? "paling banyak {grams} gram karbo per jam" : "sekitar {grams} gram karbo per jam", { grams: carbs.gPerHour });
  const items = carbs.carry.map(({ name, portions, portionDesc }) => t("{name} {portions} porsi (1 porsi = {portionDesc})", { name, portions: portion(portions), portionDesc })).join(", ");
  const drinking = carbs.drink ? ` ${t("{name}: {portionDesc} dibagi {sips} kali minum, tiap {minutes} menit. Air putih: 2–3 teguk tiap 30 menit, tambah kalau haus.", { name: carbs.drink.name, portionDesc: carbs.drink.portionDesc, sips: carbs.drink.sipsPerPortion, minutes: carbs.drink.minutesPerPortion / carbs.drink.sipsPerPortion })}` : "";
  return `${carbs.drink ? t("{intro}, {amount}.", { intro, amount }) : t("{intro}, {amount} dan {sips}.", { intro, amount, sips })}${drinking} ${t("Bawa: {items}.", { items: [t("air putih"), items].filter(Boolean).join(", ") })}`;
}
