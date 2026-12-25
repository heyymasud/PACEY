import type { Bike, Goal, HrSensor, Sex } from "../model/types";

export const WEEKDAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

export const HR_SENSORS: { value: HrSensor; label: string; help: string }[] = [
  { value: "pergelangan", label: "Jam di pergelangan", help: "Paling praktis; kurang akurat di jalur bergelombang." },
  { value: "chest_strap", label: "Chest strap", help: "Sabuk di dada; paling akurat." },
  { value: "armband", label: "Armband", help: "Ban di lengan; lebih stabil daripada pergelangan." },
];

export const GOALS: { value: Goal; label: string; help: string }[] = [
  { value: "performa", label: "Naik performa", help: "Lebih kuat dan lebih jauh." },
  { value: "bugar", label: "Bugar dan sehat", help: "Badan segar, rutin bergerak." },
  { value: "turun_berat", label: "Turun berat badan", help: "Lebih banyak gowes santai yang konsisten, tanpa hitung kalori." },
  { value: "event", label: "Persiapan event", help: "Siap di hari gran fondo atau lomba. Catat event-nya di Pengaturan, bagian Event." },
];

export const BIKES: { value: Bike; label: string }[] = [
  { value: "road", label: "Road bike" },
  { value: "mtb", label: "MTB" },
  { value: "gravel", label: "Gravel" },
  { value: "harian", label: "Sepeda harian" },
];

export const SEXES: { value: Sex; label: string }[] = [
  { value: "pria", label: "Pria" },
  { value: "wanita", label: "Wanita" },
];

export const labelOf = <T extends string>(options: readonly { value: T; label: string }[], value: T) => options.find((option) => option.value === value)?.label ?? value;
