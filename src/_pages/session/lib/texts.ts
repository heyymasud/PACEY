import type { SessionFueling } from "@/entities/fuel-item";
import { formatLongDate, SESSION_LABELS } from "@/entities/training-day";
import type { MoveOption, ReplaceCard } from "../model/types";

/** "Tempo 60 menit"; istirahat tanpa durasi. */
export const describeSession = ({ kind, durationMin }: ReplaceCard["payload"]["from"]) => (durationMin > 0 ? `${SESSION_LABELS[kind]} ${durationMin} menit` : SESSION_LABELS[kind]);

export function describeMove({ date, swapKind }: MoveOption): { label: string; help: string } {
  const label = formatLongDate(date);
  if (swapKind === null) return { label, help: "Belum ada sesi" };
  return { label, help: swapKind === "istirahat" ? "Hari istirahat, ikut bertukar" : `Bertukar dengan ${SESSION_LABELS[swapKind]}` };
}

const joinIdeas = (ideas: string[]) => ideas.map((idea) => idea.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " atau $1");

/** Kalimat minum yang disetujui pemilik 2026-12-23 (OQ-06). */
export function drinkText({ medical, drink: { sipEveryMin, mlPerHour, hot } }: SessionFueling["plan"]): string {
  const amount = mlPerHour ? `, kira-kira ${mlPerHour.join("–")} ml per jam` : "";
  const heat = !hot ? "" : mlPerHour ? " Panas: minum lebih sering, dekati batas atas, dan pakai minuman elektrolit." : " Panas: minum lebih sering.";
  return `Minum beberapa teguk tiap ${sipEveryMin.join("–")} menit${amount}. Ikuti rasa haus, jangan dipaksa.${medical ? " Kalau dokter membatasi cairanmu, ikuti dokter." : heat}`;
}

export function preRideText({ kind, ideas }: SessionFueling["preRide"]): string {
  const example = ideas.length > 0 ? `, misalnya ${joinIdeas(ideas)}` : "";
  return kind === "camilan" ? `Camilan ringan 30–60 menit sebelum berangkat${example}.` : `Makan seperti biasa 2–3 jam sebelum berangkat${example}.`;
}
