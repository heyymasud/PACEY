import type { FuelItem } from "@/entities/fuel-item";

/** Kelompok di daftar dan di formulir tambah item, sesuai urutan tampil. */
export const KINDS: { value: FuelItem["kind"]; label: string }[] = [
  { value: "minuman", label: "Minuman" },
  { value: "gel_bar", label: "Gel & bar" },
  { value: "makanan", label: "Makanan" },
];
