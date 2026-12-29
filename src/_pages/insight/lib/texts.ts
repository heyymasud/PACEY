import type { Insight, ZoneTime } from "../model/types";
import { type T } from "@/shared/i18n";

/** "52 dari 60 menit · 74% di zona target". */
export function factsText(t: T, { planMin, riddenMin, zonePct, hard }: NonNullable<Insight["assessment"]>, dayRides: number): string {
  const zone = zonePct === null ? null : t("{zonePct}% {nilai}di zona target", { zonePct, nilai: hard ? `${t("blok berat")} ` : "" });
  return [t("{riddenMin} dari {planMin} menit", { riddenMin, planMin }), dayRides > 1 && t("{dayRides} ride", { dayRides }), zone].filter(Boolean).join(" · ");
}

/** Persen zona target untuk judul grafik. null = ditulis di baris fakta: gabungan beberapa ride, hanya blok berat, atau tanpa grafik. */
export function chartPct({ assessment, dayRides, ride }: Pick<Insight, "assessment" | "dayRides" | "ride">): number | null {
  if (!assessment || !ride.hr || dayRides > 1 || assessment.hard || assessment.soFar) return null;
  return assessment.zonePct;
}

export function bpmText(t: T, { from, to }: NonNullable<ZoneTime["bpm"]>): string {
  if (from === null) return t("sampai {to} bpm", { to: to ?? "" });
  return to === null ? t("mulai {from} bpm", { from }) : t("{from}–{to} bpm", { from, to });
}

/** Kalimat sistem di bawah ulasan; null = ulasan coach sudah jadi, atau ride lama yang memang tidak diulas. */
export function statusText(t: T, status: Insight["status"]): string | null {
  if (status === "pending") return t("Coach masih menulis ulasannya. Buka lagi nanti.");
  if (status === "fallback") return t("Ulasan coach belum bisa dibuat. Ini ringkasan dari datamu.");
  return null;
}

const MEDICAL = "Kamu mencatat kondisi medis di skrining, jadi PACEY tidak memberi angka makan dan minum. Tanyakan kebutuhanmu ke dokter atau ahli gizi.";

export function duringRideText(t: T, { medical, carbs }: Insight["fueling"], minutes: number): string {
  if (medical) return t(MEDICAL);
  if (!carbs) return t("Untuk {minutes} menit, minum saja sudah cukup.", { minutes });
  return t("Patokan untuk {minutes} menit: {nilai} {gPerHour} g karbo per jam, total {totalG} g.", { minutes, nilai: carbs.isMaximum ? t("maksimal") : t("sekitar"), gPerHour: carbs.gPerHour, totalG: carbs.totalG });
}

export function afterRideText(t: T, { recoveryIdeas }: Insight["fueling"]): string {
  const ideas = recoveryIdeas.length > 0 ? ` ${t("Sumber karbo yang cocok untukmu: {toLowerCase}.", { toLowerCase: recoveryIdeas.join(", ").toLowerCase() })}` : "";
  return t("Minum sesuai haus, lalu makan seperti biasa dengan karbo dan lauk berprotein.{ideas}", { ideas });
}
