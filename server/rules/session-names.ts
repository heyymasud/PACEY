// Nama sesi dan hari untuk kalimat dari mesin aturan; sama dengan label di layar.
import type { SessionKind } from "./program";

const NAMES: Record<SessionKind, string> = { istirahat: "Istirahat", pemulihan: "Pemulihan", endurance: "Endurance santai", ride_panjang: "Ride panjang", tempo: "Tempo", interval: "Interval" };

export const nameSession = ({ kind, durationMin }: { kind: SessionKind; durationMin: number }) => (durationMin > 0 ? `${NAMES[kind]} ${durationMin} menit` : NAMES[kind]);

const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short" });
/** "Minggu 27 Des": untuk pilihan hari yang bisa jatuh di minggu mana saja. */
export const nameDate = (date: string) => `${nameDay(date)} ${dayMonth.format(new Date(`${date}T00:00:00Z`))}`;
export const nameDay = (date: string) => weekday.format(new Date(`${date}T00:00:00Z`));
