// Minggu valid tanpa AI (BR-PRG-14, NFR-REL-02).
import { type Constraints, STEP_MIN } from "./program-constraints";
import { type Block, estimateLoad, MAX_RIDES_PER_WEEK, type PlannedSession, SESSION_LIBRARY, type SessionKind, validateWeek } from "./program-validate";

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const HARD_BLOCKS = {
  tempo: [{ minutes: 10, zone: 3 }, { minutes: 10, zone: 3 }],
  interval: [{ minutes: 3, zone: 4 }, { minutes: 3, zone: 4 }, { minutes: 3, zone: 4 }, { minutes: 3, zone: 4 }],
} satisfies Record<string, Block[]>;

function makeSession(weekday: number, kind: SessionKind): PlannedSession {
  const spec = SESSION_LIBRARY[kind];
  return { weekday, kind, durationMin: spec.min, zoneTarget: spec.zone, blocks: kind === "tempo" || kind === "interval" ? HARD_BLOCKS[kind] : [] };
}

/** Hari sesi berat: sejauh mungkin dari ride panjang, tidak berurutan. */
function pickHardDays(days: number[], c: Constraints): number[] {
  const anchor = c.longRideWeekday ?? 6;
  const picked: number[] = [];
  const candidates = days.filter((d) => d !== c.longRideWeekday && (c.maxMinutes[d] ?? 0) >= SESSION_LIBRARY.tempo.min && !(d === c.firstWeekday && c.previousDayHard) && !c.easyDays.includes(d))
    .sort((a, b) => Math.abs(b - anchor) - Math.abs(a - anchor) || a - b);
  for (const day of candidates) {
    if (picked.length < c.maxHardSessions && picked.every((p) => Math.abs(p - day) > 1)) picked.push(day);
  }
  return picked;
}

function easyKind(weekday: number, c: Constraints): SessionKind {
  if ((c.maxMinutes[weekday] ?? 0) < SESSION_LIBRARY.endurance.min) return "pemulihan";
  return weekday === c.longRideWeekday ? "ride_panjang" : "endurance";
}

/** Endurance sehari setelah sesi berat menjadi pemulihan, selama Zona 2 tetap mayoritas (BR-PRG-01). */
function easeAfterHardDays(rides: PlannedSession[], hardDays: number[], c: Constraints): PlannedSession[] {
  if (c.prioritizeZone2) return rides;
  return hardDays.reduce((week, hardDay) => {
    const eased = week.map((s) => (s.weekday === hardDay + 1 && s.kind === "endurance" ? makeSession(s.weekday, "pemulihan") : s));
    return validateWeek(eased, c).length === 0 ? eased : week;
  }, rides);
}

/** Naikkan durasi bergiliran 5 menit sampai anggaran beban atau batas tiap sesi habis. */
function growDurations(rides: PlannedSession[], c: Constraints): PlannedSession[] {
  const grown = rides.map((s) => ({ ...s }));
  let budget = c.maxLoad - grown.reduce((sum, s) => sum + estimateLoad(s, c.loadPerHour), 0);
  let changed = true;
  while (changed) {
    changed = false;
    for (const session of grown) {
      const longer = session.durationMin + STEP_MIN;
      const kindMax = session.kind === "ride_panjang" ? c.longRideMaxMin : SESSION_LIBRARY[session.kind].max;
      const cost = estimateLoad({ ...session, durationMin: longer }, c.loadPerHour) - estimateLoad(session, c.loadPerHour);
      if (longer > Math.min(kindMax, c.maxMinutes[session.weekday] ?? 0) || cost > budget) continue;
      session.durationMin = longer;
      budget -= cost;
      changed = true;
    }
  }
  return grown;
}

/** Minggu valid tanpa AI. Selalu lolos validateWeek (diuji sebagai properti). */
export function fallbackWeek(c: Constraints): PlannedSession[] {
  if (c.blockedBy) return [];
  // Hari ride panjang dipilih dulu, lalu hari dengan waktu terbanyak; maksimal 6 hari gowes.
  const days = DAYS.filter((d) => (c.maxMinutes[d] ?? 0) >= SESSION_LIBRARY.pemulihan.min)
    .sort((a, b) => Number(b === c.longRideWeekday) - Number(a === c.longRideWeekday) || (c.maxMinutes[b] ?? 0) - (c.maxMinutes[a] ?? 0) || a - b)
    .slice(0, MAX_RIDES_PER_WEEK);

  const plan = (hardDays: number[], rideDays: number[]) =>
    rideDays.map((day) => makeSession(day, hardDays.includes(day) ? (c.allowsInterval && day === hardDays[0] ? "interval" : "tempo") : easyKind(day, c)));

  // Kurangi sesi berat, lalu hari dengan waktu tersingkat, sampai durasi minimum pun muat di pagar.
  let hardDays = pickHardDays(days, c);
  let rideDays = days;
  while (validateWeek(plan(hardDays, rideDays), c).length > 0) {
    if (hardDays.length > 0) hardDays = hardDays.slice(0, -1);
    else rideDays = rideDays.slice(0, -1);
  }
  const rides = growDurations(easeAfterHardDays(plan(hardDays, rideDays), hardDays, c), c);
  return DAYS.filter((d) => d >= c.firstWeekday).map((day) => rides.find((s) => s.weekday === day) ?? makeSession(day, "istirahat"));
}
