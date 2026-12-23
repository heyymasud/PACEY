import type { FuelItem } from "@/entities/fuel-item";

/** Pilihan pola makan; sisanya alergi atau isian bebas. */
const DIET_TEXT: Record<string, string> = { vegetarian: "vegetarian", halal: "halal", kafein: "tanpa kafein" };

/** Pola makan dulu: ["susu", "halal"] → "halal, bebas susu" */
export const needText = (terms: string[]): string => [...terms.filter((term) => term in DIET_TEXT), ...terms.filter((term) => !(term in DIET_TEXT))].map((term) => DIET_TEXT[term] ?? `bebas ${term}`).join(", ");

/** Alasan item disembunyikan, yang paling pasti lebih dulu. */
export function hiddenReason({ contains, toCheck, isAnimal, hiddenByUser }: Pick<FuelItem, "contains" | "toCheck" | "isAnimal" | "hiddenByUser">): string {
  if (contains.length > 0) return `Mengandung ${contains.join(", ")}`;
  if (hiddenByUser) return "Kamu sembunyikan";
  return isAnimal && toCheck.some((term) => term === "vegetarian" || term === "vegan") ? "Memuat bahan dari hewan" : `Belum terbukti ${needText(toCheck)}`;
}
