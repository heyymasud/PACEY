import { type T } from "@/shared/i18n";

export const formatGrams = (t: T, grams: number) => t("{grams} g", { grams: grams.toLocaleString(t.locale) });

/** 0,5 → "½ porsi"; 2,5 → "2½ porsi". */
export function formatPortions(t: T, portions: number): string {
  const whole = Math.floor(portions);
  return t("{nilai}{nilai2} porsi", { nilai: whole || "", nilai2: portions > whole ? "½" : "" });
}
