import type { FuelItem } from "./fueling-food";

export type FuelPortion = { itemId: string; name: string; portionDesc: string; portions: number };
/** Minuman berkarbo: diteguk sepanjang jalan, tidak pernah dijadwalkan sekali habis (BR-FUE-08). */
export type DrinkPlan = FuelPortion & { minutesPerPortion: number; /** Satu porsi dibagi rata menjadi sekian kali minum. */ sipsPerPortion: number };
export type FuelStop = { minute: number; km: number | null } & FuelPortion;

export const STANDARD_G_PER_H = 30;
/** Juga batas serapan karbo selain fruktosa; di atasnya hanya dari campuran glukosa dan fruktosa. */
export const LONG_MAX_G_PER_H = 60;
const FRUCTOSE = "fruktosa";
/** Jeda makan yang mudah diingat. */
const STOP_EVERY_MIN = 30;
const LONG_STOP_EVERY_MIN = 20;
/** Tidak perlu makan lagi menjelang selesai. */
const LAST_STOP_BEFORE_END_MIN = 15;
/** Porsi di atas ini boleh dibagi dua. */
const SPLIT_ABOVE_G = 25;
/** Satu porsi minuman dihabiskan paling cepat selama ini (BR-FUE-08). */
const MIN_PER_DRINK = 60;
/** Seperempat porsi tiap 15–30 menit; porsi yang harus bertahan lebih lama dibagi delapan. Pembulatannya membuat jedanya selalu kelipatan 5 menit. */
const LONG_DRINK_ABOVE_MIN = 120;
const SIPS = { usual: 4, long: 8 };
const SIP_ROUND_MIN = 5;
/** Misalnya botol 1,5 liter. */
const LARGE_DRINK_ABOVE_G = 50;

export const isMixed = ({ tags }: FuelItem) => tags.includes(FRUCTOSE);
/** Batas atas: item yang lebih besar dari jatah per jamnya ikut dibagi, supaya tidak hilang dari rencana. */
const unitOf = ({ carbG }: FuelItem, { gPerHour, isMaximum }: StopTarget) => (carbG > SPLIT_ABOVE_G || (isMaximum && carbG > gPerHour) ? 0.5 : 1);

/** Dibulatkan ke bawah per setengah porsi (kemasan besar: seperempat), jadi karbonya tidak pernah melewati batas per jam. */
export function planDrink(item: FuelItem | undefined, durationMin: number, gPerHour: number): DrinkPlan | null {
  if (!item) return null;
  const limit = Math.min(gPerHour, LONG_MAX_G_PER_H);
  const neededMin = Math.max(MIN_PER_DRINK, (item.carbG / limit) * 60);
  const sipsPerPortion = neededMin > LONG_DRINK_ABOVE_MIN ? SIPS.long : SIPS.usual;
  const roundTo = sipsPerPortion * SIP_ROUND_MIN;
  const minutesPerPortion = Math.ceil(neededMin / roundTo) * roundTo;
  const step = item.carbG > LARGE_DRINK_ABOVE_G ? 0.25 : 0.5;
  const portions = Math.floor(durationMin / minutesPerPortion / step) * step;
  return portions === 0 ? null : { itemId: item.id, name: item.name, portionDesc: item.portionDesc, portions, minutesPerPortion, sipsPerPortion };
}

/** Jatah untuk makanan, setelah dikurangi karbo dari minuman. */
type StopTarget = { durationMin: number; totalG: number; gPerHour: number; /** Jatah per jam untuk karbo selain fruktosa. */ plainGPerHour: number; isMaximum: boolean };

export function planStops(items: FuelItem[], target: StopTarget, avgSpeedKmh: number | null) {
  const { durationMin, totalG, gPerHour, plainGPerHour, isMaximum } = target;
  const every = gPerHour > STANDARD_G_PER_H ? LONG_STOP_EVERY_MIN : STOP_EVERY_MIN;
  const count = Math.floor((durationMin - LAST_STOP_BEFORE_END_MIN) / every);
  const stops: FuelStop[] = [];
  const grams: { minute: number; g: number; mixed: boolean }[] = [];
  let eaten = 0;
  /** Sisa jatah di jam terakhir dan sejak berangkat, untuk item yang ikut dihitung `counts`. */
  const roomFor = (minute: number, limit: number, counts: (stop: { mixed: boolean }) => boolean) => {
    const counted = grams.filter(counts);
    const sum = (rows: typeof grams) => rows.reduce((total, { g }) => total + g, 0);
    return Math.min((limit * minute) / 60 - sum(counted), limit - sum(counted.filter((stop) => stop.minute > minute - 60)));
  };
  for (let i = 0; i < count; i++) {
    const item = items[i % items.length];
    if (!item) break;
    const minute = (i + 1) * every;
    const goal = (totalG * (i + 1)) / count;
    // BR-FUE-01: batas per jam berlaku untuk jam mana pun, bukan rata-rata seluruh ride.
    const mixed = isMixed(item);
    // BR-FUE-02: di atas 60 g/jam hanya sumber fruktosa yang boleh menambah.
    const room = Math.min(roomFor(minute, gPerHour, () => true), mixed ? Infinity : roomFor(minute, plainGPerHour, (stop) => !stop.mixed));
    const unit = unitOf(item, target);
    const unitG = unit * item.carbG;
    // Batas atas tidak boleh dilewati; target ±30 g/jam boleh dibulatkan ke porsi terdekat.
    const units = Math.max(0, isMaximum ? Math.floor(room / unitG) : Math.ceil((goal - eaten) / unitG - 0.5));
    if (units === 0) continue;
    const portions = units * unit;
    eaten += units * unitG;
    grams.push({ minute, g: units * unitG, mixed });
    stops.push({ minute, km: avgSpeedKmh === null ? null : Math.round((avgSpeedKmh * minute) / 60), itemId: item.id, name: item.name, portionDesc: item.portionDesc, portions });
  }
  return { stops, eaten };
}
