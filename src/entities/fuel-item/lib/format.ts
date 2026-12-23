export const formatGrams = (grams: number) => `${grams.toLocaleString("id-ID")} g`;

/** 0,5 → "½ porsi"; 2,5 → "2½ porsi". */
export function formatPortions(portions: number): string {
  const whole = Math.floor(portions);
  return `${whole || ""}${portions > whole ? "½" : ""} porsi`;
}
