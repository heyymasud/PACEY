// Bukti progres dari data asli (FR-GAM-05, BR-GAM-08, BR-GAM-09). Fungsi murni, tanpa AI.
import { addDays } from "../time";

export const PROOF_KINDS = ["kebugaran", "hr_istirahat", "berat", "kecepatan"] as const;
export type ProofKind = (typeof PROOF_KINDS)[number];
/** `bpm` hanya untuk kecepatan: detak yang dibandingkan. */
export type Proof = { kind: ProofKind; from: number; to: number; trend: "naik" | "turun" | "tetap"; bpm: number | null };
export type BodyDay = { date: string; ctl: number | null; restingHr: number | null; weightKg: number | null };
/** Ride jalan raya dengan detak yang bisa dipercaya. */
export type PacedRide = { date: string; kmh: number; bpm: number };

/** BR-GAM-08: minimal 4 minggu data untuk ukuran itu. */
const MIN_WEEKS = 4;
const PROOF_DAYS = MIN_WEEKS * 7;
/** Selisih yang lebih kecil dari ini dianggap tetap: naik turun harian biasa. */
const NOISE: Record<ProofKind, number> = { kebugaran: 1, hr_istirahat: 2, berat: 0.5, kecepatan: 0.5 };
/** "Detak yang sama" = selisih rata-rata ride paling banyak sekian. */
const SAME_BPM = 5;
const MIN_RIDES = 3;
/** Pembanding kecepatan: ride 8 minggu sebelum masa yang dilaporkan. */
export const PACE_BASE_DAYS = 56;

const round1 = (value: number) => Math.round(value * 10) / 10;
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const median = (values: number[]) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

function toProof(kind: ProofKind, before: number, after: number, bpm: number | null = null): Proof {
  const [from, to] = kind === "berat" || kind === "kecepatan" ? [round1(before), round1(after)] : [Math.round(before), Math.round(after)];
  const change = to - from;
  return { kind, from, to, bpm, trend: Math.abs(change) < NOISE[kind] ? "tetap" : change > 0 ? "naik" : "turun" };
}

/** Rata-rata minggu pertama dibanding minggu terakhir; null bila salah satu dari 4 minggu terakhirnya kosong. */
function compareBody(kind: ProofKind, points: { date: string; value: number }[], from: string, to: string): Proof | null {
  const weeks = Array.from({ length: MIN_WEEKS }, (_, i) => points.filter(({ date }) => date > addDays(to, -7 * (i + 1)) && date <= addDays(to, -7 * i)));
  if (weeks.some((week) => week.length === 0)) return null;
  const first = points.filter(({ date }) => date >= from && date < addDays(from, 7));
  const last = weeks[0] ?? [];
  return toProof(kind, average((first.length > 0 ? first : (weeks.at(-1) ?? [])).map(({ value }) => value)), average(last.map(({ value }) => value)));
}

/** BR-GAM-09: selalu perkiraan; angin dan medan ikut berpengaruh. */
function comparePace(rides: PacedRide[], from: string): Proof | null {
  const recent = rides.filter(({ date }) => date >= from);
  if (recent.length === 0) return null;
  const bpm = Math.round(median(recent.map((ride) => ride.bpm)));
  const same = rides.filter((ride) => Math.abs(ride.bpm - bpm) <= SAME_BPM).toSorted((a, b) => a.date.localeCompare(b.date));
  const [before, after] = [same.filter(({ date }) => date < from), same.filter(({ date }) => date >= from)];
  const span = (Date.parse(same.at(-1)?.date ?? from) - Date.parse(same[0]?.date ?? from)) / 86_400_000;
  if (before.length < MIN_RIDES || after.length < MIN_RIDES || span < PROOF_DAYS) return null;
  return toProof("kecepatan", median(before.map(({ kmh }) => kmh)), median(after.map(({ kmh }) => kmh)), bpm);
}

type ProofInput = { from: string; to: string; body: BodyDay[]; rides: PacedRide[]; /** Berat badan hanya untuk yang targetnya turun berat (BR-PRG-17). */ wantsWeight: boolean };

/** `missing` = ukuran yang datanya belum cukup: disebut apa adanya, tanpa klaim. */
export function buildProof({ from, to, body, rides, wantsWeight }: ProofInput): { proofs: Proof[]; missing: ProofKind[] } {
  const points = (pick: (day: BodyDay) => number | null) => body.flatMap((day) => { const value = pick(day); return value === null ? [] : [{ date: day.date, value }]; });
  const results: Record<ProofKind, Proof | null> = {
    kebugaran: compareBody("kebugaran", points(({ ctl }) => ctl), from, to),
    hr_istirahat: compareBody("hr_istirahat", points(({ restingHr }) => restingHr), from, to),
    berat: compareBody("berat", points(({ weightKg }) => weightKg), from, to),
    kecepatan: comparePace(rides, from),
  };
  const kinds = PROOF_KINDS.filter((kind) => kind !== "berat" || wantsWeight);
  return { proofs: kinds.flatMap((kind) => results[kind] ?? []), missing: kinds.filter((kind) => results[kind] === null) };
}

/**
 * AC-GAM-03: kebugaran sebelum dan setelah lama tidak gowes, selama jedanya masih berjalan atau baru seminggu berakhir. null = tidak ada jeda atau tidak turun.
 */
export function findFitnessDrop(rideDates: string[], body: BodyDay[], today: string, awayDays: number): { from: number; to: number } | null {
  const dates = [...new Set(rideDates), today].sort();
  const gap = dates.findLastIndex((date, i) => i > 0 && addDays(dates[i - 1] ?? date, awayDays) <= date && date >= addDays(today, -7));
  const leftOn = dates[gap - 1];
  if (gap < 1 || !leftOn) return null;
  const ctlOn = (until: string) => body.filter(({ date, ctl }) => ctl !== null && date <= until).toSorted((a, b) => a.date.localeCompare(b.date)).at(-1)?.ctl;
  const [from, to] = [ctlOn(leftOn), ctlOn(today)].map((ctl) => (ctl == null ? null : Math.round(ctl)));
  return from != null && to != null && to < from ? { from, to } : null;
}
