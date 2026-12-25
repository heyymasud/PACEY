// XP dan tier dari riwayat (BR-GAM-01…06). Fungsi murni: XP selalu dihitung ulang dari data tersimpan, jadi hitung mundur dan koreksi memakai jalan yang sama.
import { mondayOf } from "../program/week";

export type XpValues = { sesuai: number; sebagian: number; belum_sesuai: number; istirahat: number; ride_bebas: number; checkin: number; minggu_penuh: number; misi: number; lencana: number };
export type XpSource = "sesi" | "istirahat" | "ride_bebas" | "checkin" | "minggu_penuh" | "misi" | "lencana";
export type XpEntry = { source: XpSource; id: string; xp: number; date: string };

/** Satu sesi yang masih bagian rencana. `label` null = belum dinilai, atau masih menunggu ride berikutnya hari itu. */
export type SessionFact = {
  id: string; date: string; kind: "ride" | "istirahat"; minutes: number;
  label: "sesuai" | "sebagian" | "belum_sesuai" | null;
  isDurationOk: boolean; hasFeel: boolean;
  /** Istirahat pilihan pengguna sebagai ganti sesi: tetap dihitung sebagai sesi yang tidak dijalani. */
  isSkipped: boolean;
};
export type RideFact = { date: string; isFree: boolean; isHard: boolean; km: number; climbM: number };
export type History = { today: string; sessions: SessionFact[]; rides: RideFact[]; checkins: string[]; events: { date: string; km: number }[]; /** Tanggal sesi yang batal karena jeda atau kunci dan tidak disusun ulang. */ dropped: string[] };

export type WeekFacts = {
  weekStart: string;
  /** Sesi yang direncanakan, tanpa yang dibatalkan karena keselamatan atau jeda. */
  planned: number;
  done: SessionFact[];
  /** Menit sesi terpanjang yang masih berlaku. */
  longestMin: number;
  rests: number; restsTaken: string[];
  checkins: string[];
  longestRideKm: number;
  /** Ada sesi yang batal karena jeda atau kunci: tidak menggagalkan misi, tetapi juga tidak memberi hadiah. */
  isCut: boolean;
};

/** BR-GAM-03: hari istirahat yang sudah lewat tanpa ride berat. */
function listRestsTaken({ today, sessions, rides }: History): string[] {
  const hard = new Set(rides.filter(({ isHard }) => isHard).map(({ date }) => date));
  return [...new Set(sessions.filter(({ kind, date }) => kind === "istirahat" && date < today && !hard.has(date)).map(({ date }) => date))];
}

export function summarizeWeeks(history: History): WeekFacts[] {
  const taken = listRestsTaken(history);
  const mondays = [...new Set(history.sessions.map(({ date }) => mondayOf(date)))].sort();
  return mondays.map((weekStart) => {
    const inWeek = ({ date }: { date: string }) => mondayOf(date) === weekStart;
    const sessions = history.sessions.filter(inWeek);
    const planned = sessions.filter(({ kind, isSkipped }) => kind === "ride" || isSkipped);
    return {
      weekStart, planned: planned.length, done: planned.filter(({ label }) => label !== null), longestMin: Math.max(0, ...planned.map(({ minutes }) => minutes)),
      rests: new Set(sessions.filter(({ kind }) => kind === "istirahat").map(({ date }) => date)).size, restsTaken: taken.filter((date) => mondayOf(date) === weekStart),
      checkins: history.checkins.filter((date) => mondayOf(date) === weekStart), longestRideKm: Math.max(0, ...history.rides.filter(inWeek).map(({ km }) => km)),
      isCut: history.dropped.some((date) => mondayOf(date) === weekStart),
    };
  });
}

/** XP dari riwayat; misi dan lencana ditambahkan pemanggil karena keduanya tersimpan. */
export function listXp(history: History, weeks: WeekFacts[], values: XpValues): XpEntry[] {
  const daily = (source: "istirahat" | "ride_bebas" | "checkin", dates: string[]) => [...new Set(dates)].map((date): XpEntry => ({ source, id: date, xp: values[source], date }));
  return [
    ...history.sessions.flatMap(({ id, label, date }): XpEntry[] => (label === null ? [] : [{ source: "sesi", id, xp: values[label], date }])),
    ...daily("istirahat", listRestsTaken(history)),
    ...daily("ride_bebas", history.rides.filter(({ isFree }) => isFree).map(({ date }) => date)),
    ...daily("checkin", history.checkins),
    ...weeks.flatMap(({ weekStart, planned, done, isCut }): XpEntry[] => (planned > 0 && !isCut && done.length === planned ? [{ source: "minggu_penuh", id: weekStart, xp: values.minggu_penuh, date: done.map(({ date }) => date).sort().at(-1) ?? weekStart }] : [])),
  ];
}

/** `thresholds` = XP untuk tier 2, 3, dan seterusnya. */
export const tierFor = (xp: number, thresholds: number[]): number => 1 + thresholds.filter((needed) => xp >= needed).length;
