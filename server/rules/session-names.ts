// Nama sesi dan hari untuk kalimat dari mesin aturan; sama dengan label di layar.
import { currentLocale, t } from "../i18n";
import type { SessionKind } from "./program";

const NAMES: Record<SessionKind, string> = { istirahat: "Istirahat", pemulihan: "Pemulihan", endurance: "Endurance santai", ride_panjang: "Ride panjang", tempo: "Tempo", interval: "Interval" };

export const nameSession = ({ kind, durationMin }: { kind: SessionKind; durationMin: number }) => (durationMin > 0 ? t("{name} {durationMin} menit", { name: t(NAMES[kind]), durationMin }) : t(NAMES[kind]));

const format = (date: string, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
/** Untuk mencocokkan pesan pengguna, bukan untuk ditampilkan. */
export const indonesianDay = (date: string) => format(date, "id-ID", { weekday: "long" });
export const englishDay = (date: string) => format(date, "en-GB", { weekday: "long" });
export const nameDay = (date: string) => format(date, currentLocale(), { weekday: "long" });
/** "Minggu 27 Des": untuk pilihan hari yang bisa jatuh di minggu mana saja. */
export const nameDate = (date: string) => `${nameDay(date)} ${format(date, currentLocale(), { day: "numeric", month: "short" })}`;
