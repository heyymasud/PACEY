import { formatLongDate, type Session } from "@/entities/training-day";

const DAY_MS = 86_400_000;
const FIRST_HARD_ZONE = 3;

/** "besok", atau nama harinya: "Sabtu". */
export const nameTarget = (today: string, target: string): string =>
  Date.parse(target) - Date.parse(today) === DAY_MS ? "besok" : (formatLongDate(target).split(",")[0] ?? target);

/** Sesi berat yang terlewat dicarikan hari lain oleh mesin aturan; sesi santai dilewati (BR-PRG-05). */
export const describeMissed = ({ zoneTarget }: Pick<Session, "zoneTarget">): string =>
  `Kalau dibiarkan, besok pagi sesi ini dicatat terlewat${(zoneTarget ?? 0) >= FIRST_HARD_ZONE ? " dan dicarikan hari lain bila ada" : ""}.`;
