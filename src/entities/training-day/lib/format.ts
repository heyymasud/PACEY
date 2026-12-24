import { formatTime } from "@/shared/lib";
import { SESSION_LABELS, ZONE_NAMES } from "../config/labels";
import type { HrRange, Session, SessionShape } from "../model/types";
import { EASY_ZONE } from "./dial";

/** "Tempo 60 menit"; istirahat tanpa durasi. */
export const describeSession = ({ kind, durationMin }: SessionShape) => (durationMin > 0 ? `${SESSION_LABELS[kind]} ${durationMin} menit` : SESSION_LABELS[kind]);

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...options });
  return (date: string) => formatter.format(new Date(`${date}T00:00:00Z`));
};

/** Tanggal lokal "YYYY-MM-DD" → "Selasa, 22 Desember". */
export const formatLongDate = format({ weekday: "long", day: "numeric", month: "long" });
/** → "Sel, 22 Des". */
export const formatShortDate = format({ weekday: "short", day: "numeric", month: "short" });

const dayNumber = format({ weekday: "short", day: "numeric" });
/** → "Sel 22". */
export const formatDayNumber = (date: string) => dayNumber(date).replace(",", "");

/** → "Sel". */
export const formatWeekday = format({ weekday: "short" });

const HOUR = 60;
const DAY = 24 * HOUR;
/** "16:00" + 40 menit → "16.00–16.40". */
export function formatRideWindow(start: string, durationMin: number): string {
  const [hours = 0, minutes = 0] = start.split(":").map(Number);
  const end = (hours * HOUR + minutes + durationMin) % DAY;
  const clock = [Math.floor(end / HOUR), end % HOUR].map((part) => String(part).padStart(2, "0")).join(":");
  return `${formatTime(start)}–${formatTime(clock)}`;
}

export const formatHrRange = ({ min, max }: HrRange) => (min === null ? `di bawah ${max + 1}` : `${min}–${max}`);

function formatMinutes(blocks: Session["blocks"], first: Session["blocks"][number]): string {
  const uniform = blocks.every((block) => block.minutes === first.minutes);
  return uniform ? `${blocks.length} × ${first.minutes}` : blocks.map((block) => block.minutes).join(" + ");
}

const zoneName = (zone: number) => ZONE_NAMES[zone - 1]?.toLowerCase() ?? `Zona ${zone}`;

/** Rasa Zona 1–5 lewat napas dan ngobrol, supaya bisa dirasakan tanpa sensor. */
const ZONE_FEELS = [
  "Napas hampir seperti biasa, ngobrol lancar.",
  "Napas teratur, masih bisa ngobrol satu kalimat penuh.",
  "Napas mulai berat, masih bisa ngobrol pendek.",
  "Napas berat, cuma sanggup menjawab satu dua kata.",
  "Napas sangat berat, hampir tidak bisa bicara.",
];
const describeFeel = (zone: number) => ZONE_FEELS[zone - 1] ?? null;

type EffortPart = { zone: number; zoneName: string; amount: string; feel: string };
/** Bagian sesi dari sudut rasa: blok inti dulu, lalu sisanya. Kosong = zonanya tidak diketahui. */
export function effortParts({ durationMin, blocks, zoneTarget }: Pick<Session, "durationMin" | "blocks" | "zoneTarget">): EffortPart[] {
  const part = (zone: number, amount: string): EffortPart[] => {
    const feel = describeFeel(zone);
    return feel ? [{ zone, zoneName: ZONE_NAMES[zone - 1] ?? "", amount, feel }] : [];
  };
  const [first] = blocks;
  if (!first) return zoneTarget === null ? [] : part(zoneTarget, `${durationMin} menit`);
  const hasRest = blocks.reduce((sum, { minutes }) => sum + minutes, 0) < durationMin;
  return [...part(first.zone, `${formatMinutes(blocks, first)} menit`), ...(hasRest ? part(EASY_ZONE, "sisanya") : [])];
}

/** Berat sesi dalam bahasa awam: "2 × 10 menit sedang" atau "35 menit santai". */
export function describeEffort({ durationMin, blocks, zoneTarget }: Pick<Session, "durationMin" | "blocks" | "zoneTarget">): string {
  const [first] = blocks;
  if (first) return `${formatMinutes(blocks, first)} menit ${zoneName(first.zone)}`;
  return zoneTarget === null ? `${durationMin} menit` : `${durationMin} menit ${zoneName(zoneTarget)}`;
}
