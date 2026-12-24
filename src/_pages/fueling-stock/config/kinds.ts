import { Banana, Candy, CupSoda, type LucideIcon } from "lucide-react";
import type { FuelItem } from "@/entities/fuel-item";

/** Kelompok di daftar dan di formulir tambah item, sesuai urutan tampil. */
export const KINDS: { value: FuelItem["kind"]; label: string; icon: LucideIcon }[] = [
  { value: "minuman", label: "Minuman", icon: CupSoda },
  { value: "gel_bar", label: "Gel & bar", icon: Candy },
  { value: "makanan", label: "Makanan", icon: Banana },
];
