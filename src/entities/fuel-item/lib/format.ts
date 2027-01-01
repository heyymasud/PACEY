import { type T } from "@/shared/i18n";

export const formatGrams = (t: T, grams: number) => t("{grams} g", { grams: grams.toLocaleString(t.locale) });

/** "1 saset (50 ml)", "2 iris (40 g)", "30 g". */
const AMOUNT = /^(\d+) ([^()\d,]+?)(?: \((\d+(?:,\d+)?) (g|ml)\))?$/;
const FRACTIONS: Record<number, string> = { 0.125: "⅛", 0.25: "¼", 0.5: "½", 0.75: "¾" };
const isMeasure = (unit: string) => unit === "g" || unit === "ml";

/** Takaran nyata: ½ × "1 saset (50 ml)" → "½ saset (25 ml)". Ukuran yang tidak terbaca memakai kata "porsi" dan menyebut ukurannya. */
export function formatAmount(t: T, { portions, portionDesc }: { portions: number; portionDesc: string }): string {
  if (portions === 1) return portionDesc;
  const withFraction = (value: number) => {
    const fraction = FRACTIONS[value % 1];
    return fraction ? `${Math.floor(value) || ""}${fraction}` : value.toLocaleString(t.locale);
  };
  const [, count, unit, size, measure] = AMOUNT.exec(portionDesc) ?? [];
  if (!count || !unit) return t("{portions} porsi (1 porsi = {portionDesc})", { portions: withFraction(portions), portionDesc });
  const total = Number(count) * portions;
  const weight = size && measure ? ` (${(Number(size.replace(",", ".")) * portions).toLocaleString(t.locale)} ${measure})` : "";
  return `${isMeasure(unit) ? total.toLocaleString(t.locale) : withFraction(total)} ${unit}${weight}`;
}
