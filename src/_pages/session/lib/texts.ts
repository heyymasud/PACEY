import type { SessionFueling } from "@/entities/fuel-item";
import { formatLongDate, SESSION_LABELS } from "@/entities/training-day";
import type { MoveOption } from "../model/types";
import { type T } from "@/shared/i18n";

export function describeMove(t: T, { date, swapKind }: MoveOption): { label: string; help: string } {
  const label = formatLongDate(t, date);
  if (swapKind === null) return { label, help: t("Belum ada sesi") };
  return { label, help: swapKind === "istirahat" ? t("Hari istirahat, ikut bertukar") : t("Bertukar dengan {nilai}", { nilai: t(SESSION_LABELS[swapKind]) }) };
}

const joinIdeas = (t: T, ideas: string[]) => ideas.map((idea) => idea.toLowerCase()).join(", ").replace(/, ([^,]*)$/, ` ${t("atau")} $1`);

/** Kalimat minum yang disetujui pemilik 2026-12-23 (OQ-06). */
export function drinkText(t: T, { medical, drink: { sipEveryMin, mlPerHour, hot } }: SessionFueling["plan"]): string {
  const amount = mlPerHour ? t(", kira-kira {mlPerHour} ml per jam", { mlPerHour: mlPerHour.join("–") }) : "";
  const heat = !hot ? "" : mlPerHour ? ` ${t("Panas: minum lebih sering, dekati batas atas, dan pakai minuman elektrolit.")}` : ` ${t("Panas: minum lebih sering.")}`;
  return t("Minum beberapa teguk tiap {sipEveryMin} menit{amount}. Ikuti rasa haus, jangan dipaksa.{nilai}", { sipEveryMin: sipEveryMin.join("–"), amount, nilai: medical ? ` ${t("Kalau dokter membatasi cairanmu, ikuti dokter.")}` : heat });
}

export function preRideText(t: T, { kind, ideas }: SessionFueling["preRide"]): string {
  const example = ideas.length > 0 ? t(", misalnya {ideas}", { ideas: joinIdeas(t, ideas) }) : "";
  return kind === "camilan" ? t("Camilan ringan 30–60 menit sebelum berangkat{example}.", { example }) : t("Makan seperti biasa 2–3 jam sebelum berangkat{example}.", { example });
}
