import { Award, BatteryLow, Bike, CalendarDays, ChartNoAxesColumn, CloudSun, type LucideIcon, Sunrise } from "lucide-react";

/** Hanya membantu mata; jenisnya selalu terbaca dari judulnya. */
export const KIND_ICONS: Record<string, LucideIcon> = {
  pagi: Sunrise,
  malam: CloudSun,
  keselamatan: BatteryLow,
  analisa_ride: ChartNoAxesColumn,
  laporan_mingguan: CalendarDays,
  program: CalendarDays,
  tidak_aktif: Bike,
  tier: Award,
  rapor_bulanan: ChartNoAxesColumn,
};
