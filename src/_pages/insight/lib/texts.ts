import type { Insight, ZoneTime } from "../model/types";
import { type T } from "@/shared/i18n";

export function bpmText(t: T, { from, to }: NonNullable<ZoneTime["bpm"]>): string {
  if (from === null) return t("sampai {to} bpm", { to: to ?? "" });
  return to === null ? t("mulai {from} bpm", { from }) : t("{from}–{to} bpm", { from, to });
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
