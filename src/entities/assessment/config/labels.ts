import { Check, CircleDotDashed, type LucideIcon, Minus } from "lucide-react";
import type { Label } from "../model/types";

/** Ikon dan teks, tinta saja: tidak ada merah untuk menghakimi (brief insight § 5). */
export const ASSESSMENT_LABELS: Record<Label, { text: string; icon: LucideIcon }> = {
  sesuai: { text: "Sesuai", icon: Check },
  sebagian: { text: "Sebagian", icon: CircleDotDashed },
  belum_sesuai: { text: "Belum sesuai", icon: Minus },
};
