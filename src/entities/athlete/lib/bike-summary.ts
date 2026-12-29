import type { T } from "@/shared/i18n";
import { BIKES, labelOf } from "../config/labels";
import type { OwnedBike } from "../model/types";

/** "Road bike · 9,5 kg". */
export const bikeSummary = (t: T, { kind, weightKg }: OwnedBike) => [t(labelOf(BIKES, kind)), weightKg !== null && t("{weight} kg", { weight: weightKg.toLocaleString(t.locale) })].filter(Boolean).join(" · ");
