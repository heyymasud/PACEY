import { formatShortDate, type ZoneCard } from "@/entities/training-day";
import { type T } from "@/shared/i18n";

/** Alasan usulan zona: dari ride mana, akibatnya, dan kapan sebaiknya ditolak. */
export const describeZoneReason = (t: T, { date, from, to }: Pick<ZoneCard, "date" | "from" | "to">) =>
  t("Terbaca {maxHr} bpm di ride {shortDate}. Kalau setuju, batas semua zona ikut naik (Zona 2 sampai {zoneMax} bpm, tadinya {zoneMax2}) dan ditulis ke intervals.icu. Kalau angkanya janggal, misalnya jam longgar, pakai zona lama.", { maxHr: to.maxHr, shortDate: formatShortDate(t, date), zoneMax: to.zone2Max, zoneMax2: from.zone2Max });
