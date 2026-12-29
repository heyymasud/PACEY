import { formatTime } from "@/shared/lib";
import { SESSION_LABELS, ZONE_NAMES } from "../config/labels";
import type { HrRange, Session, SessionShape } from "../model/types";
import { EASY_ZONE } from "./dial";
import { type T } from "@/shared/i18n";

/** "Tempo 60 menit"; istirahat tanpa durasi. */
export const describeSession = (t: T, { kind, durationMin }: SessionShape) => (durationMin > 0 ? t("{nilai} {durationMin} menit", { nilai: t(SESSION_LABELS[kind]), durationMin }) : t(SESSION_LABELS[kind]));

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatters = new Map<string, Intl.DateTimeFormat>();
  return (t: T, date: string) => {
    const formatter = formatters.get(t.locale) ?? new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", ...options });
    formatters.set(t.locale, formatter);
    return formatter.format(new Date(`${date}T00:00:00Z`));
  };
};

/** Tanggal lokal "YYYY-MM-DD" → "Selasa, 22 Desember". */
export const formatLongDate = format({ weekday: "long", day: "numeric", month: "long" });
/** → "Selasa". */
export const formatLongDay = format({ weekday: "long" });
/** → "Sel, 22 Des". */
export const formatShortDate = format({ weekday: "short", day: "numeric", month: "short" });

const dayNumber = format({ weekday: "short", day: "numeric" });
/** → "Sel 22". */
export const formatDayNumber = (t: T, date: string) => dayNumber(t, date).replace(",", "");

/** → "Sel". */
export const formatWeekday = format({ weekday: "short" });

const HOUR = 60;
const DAY = 24 * HOUR;
/** "16:00" + 40 menit → "16.00–16.40". */
export function formatRideWindow(t: T, start: string, durationMin: number): string {
  const [hours = 0, minutes = 0] = start.split(":").map(Number);
  const end = (hours * HOUR + minutes + durationMin) % DAY;
  const clock = [Math.floor(end / HOUR), end % HOUR].map((part) => String(part).padStart(2, "0")).join(":");
  return `${formatTime(t, start)}–${formatTime(t, clock)}`;
}

export const formatHrRange = (t: T, { min, max }: HrRange) => (min === null ? t("di bawah {nilai}", { nilai: max + 1 }) : `${min}–${max}`);

function formatMinutes(blocks: Session["blocks"], first: Session["blocks"][number]): string {
  const uniform = blocks.every((block) => block.minutes === first.minutes);
  return uniform ? `${blocks.length} × ${first.minutes}` : blocks.map((block) => block.minutes).join(" + ");
}

const zoneName = (t: T, zone: number) => t(ZONE_NAMES[zone - 1])?.toLowerCase() ?? t("Zona {zone}", { zone });

/** Rasa Zona 1–5 lewat napas dan ngobrol, supaya bisa dirasakan tanpa sensor. */
const ZONE_FEELS = [
  "Napas hampir seperti biasa, ngobrol lancar.",
  "Napas teratur, masih bisa ngobrol satu kalimat penuh.",
  "Napas mulai berat, masih bisa ngobrol pendek.",
  "Napas berat, cuma sanggup menjawab satu dua kata.",
  "Napas sangat berat, hampir tidak bisa bicara.",
];
/** Rasanya di badan saat berada di zona itu. */
export const describeFeel = (t: T, zone: number) => t(ZONE_FEELS[zone - 1]) ?? null;

type EffortPart = { zone: number; zoneName: string; amount: string; feel: string };
/** Bagian sesi dari sudut rasa: blok inti dulu, lalu sisanya. Kosong = zonanya tidak diketahui. */
export function effortParts(t: T, { durationMin, blocks, zoneTarget }: Pick<Session, "durationMin" | "blocks" | "zoneTarget">): EffortPart[] {
  const part = (zone: number, amount: string): EffortPart[] => {
    const feel = describeFeel(t, zone);
    return feel ? [{ zone, zoneName: t(ZONE_NAMES[zone - 1]) ?? "", amount, feel }] : [];
  };
  const [first] = blocks;
  if (!first) return zoneTarget === null ? [] : part(zoneTarget, t("{durationMin} menit", { durationMin }));
  const hasRest = blocks.reduce((sum, { minutes }) => sum + minutes, 0) < durationMin;
  return [...part(first.zone, t("{minutes} menit", { minutes: formatMinutes(blocks, first) })), ...(hasRest ? part(EASY_ZONE, t("sisanya")) : [])];
}

/** Berat sesi dalam bahasa awam: "2 × 10 menit sedang" atau "35 menit santai". */
export function describeEffort(t: T, { durationMin, blocks, zoneTarget }: Pick<Session, "durationMin" | "blocks" | "zoneTarget">): string {
  const [first] = blocks;
  if (first) return t("{minutes} menit {zone}", { minutes: formatMinutes(blocks, first), zone: zoneName(t, first.zone) });
  return zoneTarget === null ? t("{durationMin} menit", { durationMin }) : t("{minutes} menit {zone}", { minutes: durationMin, zone: zoneName(t, zoneTarget) });
}
