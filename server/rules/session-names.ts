// Nama sesi dan hari untuk kalimat dari mesin aturan; sama dengan label di layar.
import type { SessionKind } from "./program";

const NAMES: Record<SessionKind, string> = { istirahat: "Istirahat", pemulihan: "Pemulihan", endurance: "Endurance santai", ride_panjang: "Ride panjang", tempo: "Tempo", interval: "Interval" };

export const nameSession = ({ kind, durationMin }: { kind: SessionKind; durationMin: number }) => (durationMin > 0 ? `${NAMES[kind]} ${durationMin} menit` : NAMES[kind]);

const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" });
export const nameDay = (date: string) => weekday.format(new Date(`${date}T00:00:00Z`));
