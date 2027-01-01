// Rencana fueling deterministik (arsitektur § 3.3e; BR-FUE-01/03…08). Angka karbo hanya dari fuel_item, cairan dari config_value.
import { type FoodNeeds, type FuelItem, isUsable } from "./fueling-food";
import { type FuelLevel, TRAINED_ABOVE_MIN } from "./fueling-level";
import { type DrinkPlan, type FuelPortion, type FuelStop, isMixed, LONG_MAX_G_PER_H, planDrink, planStops, STANDARD_G_PER_H } from "./fueling-schedule";

export type FluidTable = { sip_every_min: [number, number]; ml_per_h: [number, number]; hot_heat_index_c: number };

export type CarryItem = FuelPortion & { alternatives: { id: string; name: string }[] };
export type CarbPlan = {
  gPerHour: number;
  /** true = batas atas (>120 menit), bukan perkiraan. */
  isMaximum: boolean;
  totalG: number;
  plannedG: number;
  drink: DrinkPlan | null;
  /** Hanya makanan dan gel. */
  stops: FuelStop[];
  carry: CarryItem[];
  /** Stok kosong atau tidak ada yang bisa dipakai: memakai daftar terkurasi (EC-FUE-01). */
  usesDefaults: boolean;
  /** Level Terlatih berlaku untuk durasi ini; `tanpa_fruktosa` = batasnya tetap 60 g/jam karena tidak ada sumber fruktosa yang jelas. */
  trained: "berlaku" | "tanpa_fruktosa" | null;
};
export type FuelPlan = {
  /** null = sesi pendek (cukup minum) atau kondisi medis. */
  carbs: CarbPlan | null;
  /** BR-FUE-06: hanya saran umum + rujukan. */
  medical: boolean;
  drink: { sipEveryMin: [number, number]; mlPerHour: [number, number] | null; hot: boolean };
};
export type FuelInput = { level: FuelLevel; durationMin: number; stock: FuelItem[]; curated: FuelItem[]; needs: FoodNeeds; medical: boolean; avgSpeedKmh: number | null; heatIndexC: number | null; fluid: FluidTable };

const DRINK_ONLY_BELOW_MIN = 60;
const STANDARD_MAX_MIN = 120;
const TRAINED_MAX_G_PER_H = 90;
const MAX_PLAN_ITEMS = 3;
const EQUIVALENT_SHARE = 0.25;

const isDrink = ({ kind }: FuelItem) => kind === "minuman";
/** Satu jenis minuman per rencana, selalu ikut bila ada; minuman lain jadi pilihan pengganti. */
function pickItems(pool: FuelItem[]): FuelItem[] {
  const drink = pool.find(isDrink);
  const foods = pool.filter((item) => !isDrink(item));
  return drink ? [...foods.slice(0, MAX_PLAN_ITEMS - 1), drink] : foods.slice(0, MAX_PLAN_ITEMS);
}

const isFood = ({ kind }: FuelItem) => kind === "makanan";

/** FR-FUE-05: item sejenis (makanan dengan makanan, kemasan dengan kemasan) dengan karbo setara yang belum ada di rencana. */
function findAlternatives(item: FuelItem, candidates: FuelItem[], usedIds: string[], hasDrink: boolean) {
  // Hanya satu minuman yang dipakai: gel yang diganti minuman kedua akan hilang dari rencana.
  const isCrowdedOut = (other: FuelItem) => hasDrink && isDrink(other) && !isDrink(item);
  return candidates.filter((other) => !isCrowdedOut(other) && !usedIds.includes(other.id) && isFood(other) === isFood(item) && Math.abs(other.carbG - item.carbG) <= item.carbG * EQUIVALENT_SHARE).map(({ id, name }) => ({ id, name }));
}

/** Yang dipakai saat stok kosong atau tidak ada yang bisa dimakan saat ride (EC-FUE-01). */
export const pickDefaults = (curated: FuelItem[], needs: FoodNeeds): FuelItem[] => pickItems(curated.filter(isUsable(needs)).slice(0, MAX_PLAN_ITEMS));
export const hasUsable = (stock: FuelItem[], needs: FoodNeeds): boolean => stock.some(isUsable(needs));

function planCarbs({ level, durationMin, stock, curated, needs, avgSpeedKmh }: FuelInput): CarbPlan {
  const isMaximum = durationMin > STANDARD_MAX_MIN;
  const isTrained = level === "terlatih" && durationMin > TRAINED_ABOVE_MIN;
  const usable = isUsable(needs);
  const own = stock.filter(usable);
  const defaults = curated.filter(usable);
  const pool = own.length > 0 ? own : defaults;
  // Terlatih: sumber fruktosa didahulukan, supaya tidak terpotong oleh batas jumlah item.
  const ordered = isTrained ? [...pool.filter(isMixed), ...pool.filter((item) => !isMixed(item))] : pool;
  const items = pickItems(own.length > 0 ? ordered : ordered.slice(0, MAX_PLAN_ITEMS));
  const trained = !isTrained ? null : items.some(isMixed) ? "berlaku" : "tanpa_fruktosa";
  const gPerHour = trained === "berlaku" ? TRAINED_MAX_G_PER_H : isMaximum ? LONG_MAX_G_PER_H : STANDARD_G_PER_H;
  const totalG = Math.round((gPerHour * durationMin) / 60);
  const drinkItem = items.find(isDrink);
  const drink = planDrink(drinkItem, durationMin, gPerHour);
  const drinkG = drink && drinkItem ? drink.portions * drinkItem.carbG : 0;
  const drinkGPerHour = drink && drinkItem ? (drinkItem.carbG * 60) / drink.minutesPerPortion : 0;
  const { stops, eaten } = planStops(items.filter((item) => !isDrink(item)), {
    durationMin, totalG: Math.max(0, totalG - drinkG), gPerHour: gPerHour - drinkGPerHour, plainGPerHour: LONG_MAX_G_PER_H - (drinkItem && isMixed(drinkItem) ? 0 : drinkGPerHour), isMaximum,
  }, avgSpeedKmh);
  const plannedG = Math.round(eaten + drinkG);
  const portionsOf = (id: string) => [...(drink ? [drink] : []), ...stops].filter(({ itemId }) => itemId === id).reduce((sum, { portions }) => sum + portions, 0);
  const used = items.filter(({ id }) => portionsOf(id) > 0);
  const usedIds = used.map(({ id }) => id);
  const candidates = [...own, ...defaults.filter(({ id }) => !own.some((item) => item.id === id))];
  const carry = used.map((item) => ({
    itemId: item.id, name: item.name, portionDesc: item.portionDesc,
    portions: portionsOf(item.id),
    alternatives: findAlternatives(item, candidates, usedIds, drink !== null),
  }));
  return { gPerHour, isMaximum, totalG, plannedG, drink, stops, carry, usesDefaults: own.length === 0, trained };
}

export function planFueling(input: FuelInput): FuelPlan {
  const { durationMin, medical, fluid, heatIndexC } = input;
  return {
    carbs: medical || durationMin < DRINK_ONLY_BELOW_MIN ? null : planCarbs(input),
    medical,
    drink: { sipEveryMin: fluid.sip_every_min, mlPerHour: medical ? null : fluid.ml_per_h, hot: heatIndexC !== null && heatIndexC >= fluid.hot_heat_index_c },
  };
}
