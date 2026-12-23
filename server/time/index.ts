// Waktu lokal pengguna (BR-NTF-03). Zona waktu IANA dari athlete.timezone.
export const DAY_MINUTES = 1440;

export type LocalClock = { date: string; minutes: number };

export function localClock(now: Date, timezone: string): LocalClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Tengah malam lokal berikutnya. ponytail: mengabaikan perubahan DST (Indonesia tidak memakainya). */
export function nextLocalMidnight(now: Date, timezone: string): Date {
  const minuteStart = Math.floor(now.getTime() / 60_000) * 60_000;
  return new Date(minuteStart + (DAY_MINUTES - localClock(now, timezone).minutes) * 60_000);
}

/** "05:30" atau "05:30:00" → 330. */
export function parseTimeOfDay(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  if (hour === undefined || minute === undefined || Number.isNaN(hour + minute)) throw new Error(`Jam tidak valid: ${value}`);
  return hour * 60 + minute;
}

/** Tanggal dan menit lokal → waktu absolut. ponytail: mengabaikan perubahan DST (Indonesia tidak memakainya). */
export function atLocalTime(date: string, minutes: number, timezone: string): Date {
  const asUtc = Date.parse(`${date}T00:00:00Z`) + minutes * 60_000;
  const shown = localClock(new Date(asUtc), timezone);
  return new Date(2 * asUtc - Date.parse(`${shown.date}T00:00:00Z`) - shown.minutes * 60_000);
}

/** 330 → "05:30". */
export const formatTimeOfDay = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
