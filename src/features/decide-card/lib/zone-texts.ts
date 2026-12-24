import { formatShortDate, type ZoneCard } from "@/entities/training-day";

/** Alasan usulan zona: dari ride mana, akibatnya, dan kapan sebaiknya ditolak. */
export const describeZoneReason = ({ date, from, to }: Pick<ZoneCard, "date" | "from" | "to">) =>
  `Terbaca ${to.maxHr} bpm di ride ${formatShortDate(date)}. Kalau setuju, batas semua zona ikut naik (Zona 2 sampai ${to.zone2Max} bpm, tadinya ${from.zone2Max}) dan ditulis ke intervals.icu. Kalau angkanya janggal, misalnya jam longgar, pakai zona lama.`;
