import type { FuelItem } from "@/entities/fuel-item";
import { type T } from "@/shared/i18n";

/** Pilihan pola makan; sisanya alergi atau isian bebas. */
const DIET_TEXT: Record<string, string> = { vegetarian: "vegetarian", halal: "halal", kafein: "tanpa kafein" };

/** Pola makan dulu: ["susu", "halal"] → "halal, bebas susu" */
export const needText = (t: T, terms: string[]): string => [...terms.filter((term) => term in DIET_TEXT), ...terms.filter((term) => !(term in DIET_TEXT))].map((term) => t(DIET_TEXT[term]) ?? t("bebas {term}", { term: t(term) })).join(", ");

/** Alasan item disembunyikan, yang paling pasti lebih dulu. */
export function hiddenReason(t: T, { contains, toCheck, isAnimal, hiddenByUser }: Pick<FuelItem, "contains" | "toCheck" | "isAnimal" | "hiddenByUser">): string {
  if (contains.length > 0) return t("Mengandung {contains}", { contains: contains.map((term) => t(term)).join(", ") });
  if (hiddenByUser) return t("Kamu sembunyikan");
  return isAnimal && toCheck.some((term) => term === "vegetarian" || term === "vegan") ? t("Memuat bahan dari hewan") : t("Belum terbukti {needText}", { needText: needText(t, toCheck) });
}
