import type { Insight } from "../model/types";

/** "52 dari 60 menit · 74% di zona target". */
export function factsText({ planMin, riddenMin, zonePct, hard }: NonNullable<Insight["assessment"]>, dayRides: number): string {
  const zone = zonePct === null ? null : `${zonePct}% ${hard ? "blok berat " : ""}di zona target`;
  return [`${riddenMin} dari ${planMin} menit`, dayRides > 1 && `${dayRides} ride`, zone].filter(Boolean).join(" · ");
}

export const rideText = ({ minutes, km }: Insight["ride"]) => [`${minutes} menit`, km !== null && `${km.toLocaleString("id-ID")} km`].filter(Boolean).join(" · ");

/** Kalimat sistem di bawah ulasan; null = ulasan coach sudah jadi, atau ride lama yang memang tidak diulas. */
export function statusText(status: Insight["status"]): string | null {
  if (status === "pending") return "Coach masih menulis ulasannya. Buka lagi nanti.";
  if (status === "fallback") return "Ulasan coach belum bisa dibuat. Ini ringkasan dari datamu.";
  return null;
}

const MEDICAL = "Kamu mencatat kondisi medis di skrining, jadi PACEY tidak memberi angka makan dan minum. Tanyakan kebutuhanmu ke dokter atau ahli gizi.";

export function duringRideText({ medical, carbs }: Insight["fueling"], minutes: number): string {
  if (medical) return MEDICAL;
  if (!carbs) return `Untuk ${minutes} menit, minum saja sudah cukup.`;
  return `Patokan untuk ${minutes} menit: ${carbs.isMaximum ? "maksimal" : "sekitar"} ${carbs.gPerHour} g karbo per jam, total ${carbs.totalG} g.`;
}

export function afterRideText({ recoveryIdeas }: Insight["fueling"]): string {
  const ideas = recoveryIdeas.length > 0 ? ` Sumber karbo yang cocok untukmu: ${recoveryIdeas.join(", ").toLowerCase()}.` : "";
  return `Minum sesuai haus, lalu makan seperti biasa dengan karbo dan lauk berprotein.${ideas}`;
}
