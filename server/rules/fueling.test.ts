import { expect, test } from "vitest";
import { checkedTags, type FoodNeeds, type FuelInput, type FuelItem, isAllowed, planFueling, suggestPreRide } from "./fueling";

const item = (id: string, name: string, carbG: number, tags: string[], kind: FuelItem["kind"] = "makanan"): FuelItem => ({ id, name, kind, carbG, portionDesc: "1 porsi", tags });
const pisang = item("1", "Pisang ambon", 12, ["saat_ride", "sebelum_ride", "bahan_tunggal", "buah"]);
const gula = item("2", "Gula aren", 9.2, ["saat_ride", "bahan_tunggal", "gula"]);
const madu = item("3", "Madu", 11.9, ["saat_ride", "bahan_tunggal", "hewani"]);
const dodol = item("4", "Dodol", 15.6, ["saat_ride"]);
const singkong = item("5", "Singkong kukus", 36, ["sebelum_ride", "bahan_tunggal", "umbi"]);
const kacang = item("6", "Kacang tanah", 16, ["saat_ride", "bahan_tunggal", "kacang"]);
const CURATED = [pisang, gula, madu, dodol, singkong, kacang];
const NO_NEEDS: FoodNeeds = { vegetarian: false, avoid: [] };
const FLUID: FuelInput["fluid"] = { sip_every_min: [15, 20], ml_per_h: [400, 800], hot_heat_index_c: 32 };

const plan = (values: Partial<FuelInput>) => planFueling({ durationMin: 90, stock: [], curated: CURATED, needs: NO_NEEDS, medical: false, avgSpeedKmh: 18, heatIndexC: null, fluid: FLUID, ...values });

test("AC-FUE-04: sesi 45 menit hanya minum", () => {
  expect(plan({ durationMin: 45, stock: [pisang] })).toEqual({ carbs: null, medical: false, drink: { sipEveryMin: [15, 20], mlPerHour: [400, 800], hot: false } });
});

test("AC-FUE-01: sesi 90 menit ±30 g/jam dari stok, per menit dan km", () => {
  const { carbs } = plan({ stock: [pisang] });
  expect(carbs).toMatchObject({ gPerHour: 30, isMaximum: false, totalG: 45, plannedG: 48, usesDefaults: false });
  expect(carbs?.stops).toMatchObject([{ minute: 30, km: 9, name: "Pisang ambon", portions: 2 }, { minute: 60, km: 18, portions: 2 }]);
  expect(carbs?.carry).toMatchObject([{ itemId: "1", portions: 4 }]);
});

test("BR-FUE-01: batas level inklusif", () => {
  expect(plan({ durationMin: 59 }).carbs).toBeNull();
  expect(plan({ durationMin: 60 }).carbs).toMatchObject({ gPerHour: 30, totalG: 30 });
  expect(plan({ durationMin: 120 }).carbs).toMatchObject({ gPerHour: 30, totalG: 60, isMaximum: false });
  expect(plan({ durationMin: 121 }).carbs).toMatchObject({ gPerHour: 60, isMaximum: true });
});

test("rencana tidak meleset jauh dari ±30 g/jam, dan tidak pernah melewati maks 60 g/jam", () => {
  const products = [13, 15, 20, 24, 30, 40].map((carbG) => item(`p${carbG}`, `Produk ${carbG}`, carbG, ["saat_ride"], "gel_bar"));
  for (const stock of [[pisang], [gula], [dodol], [pisang, dodol], ...products.map((p) => [p]), products]) {
    for (let durationMin = 60; durationMin <= 300; durationMin += 5) {
      const { carbs } = plan({ durationMin, stock });
      const label = `${stock.map(({ name }) => name).join("+")} ${durationMin}`;
      if (!carbs) throw new Error(label);
      if (carbs.isMaximum) expect(carbs.plannedG, label).toBeLessThanOrEqual(carbs.totalG);
      expect(Math.abs(carbs.plannedG - carbs.totalG), label).toBeLessThanOrEqual(carbs.isMaximum ? 25 : 13);
      expect(carbs.stops.every(({ minute }) => minute < durationMin)).toBe(true);
    }
  }
});

test("EC-FUE-01: stok kosong atau tidak ada yang bisa dipakai saat ride → daftar terkurasi", () => {
  expect(plan({ stock: [] }).carbs).toMatchObject({ usesDefaults: true, stops: [{ name: "Pisang ambon" }, { name: "Gula aren" }] });
  expect(plan({ stock: [singkong] }).carbs?.usesDefaults).toBe(true);
});

test("EC-FUE-02: kecepatan belum diketahui → tanpa km", () => {
  expect(plan({ avgSpeedKmh: null }).carbs?.stops.every(({ km }) => km === null)).toBe(true);
});

test("AC-FUE-02: vegetarian + alergi kacang → tidak ada item hewani, berkacang, atau yang isinya tidak diketahui", () => {
  const needs = { vegetarian: true, avoid: ["kacang"] };
  const { carbs } = plan({ needs, stock: CURATED, durationMin: 180 });
  const offered = [...(carbs?.stops ?? []), ...(carbs?.carry ?? []), ...(carbs?.carry.flatMap(({ alternatives }) => alternatives) ?? [])].map(({ name }) => name);
  expect(new Set(offered)).toEqual(new Set(["Pisang ambon", "Gula aren"]));
  expect(suggestPreRide(16 * 60, CURATED, needs).ideas).toEqual(["Singkong kukus"]);
});

test("tidak ada item yang lolos → target tetap ada, tanpa item", () => {
  expect(plan({ needs: { vegetarian: false, avoid: ["pisang", "gula", "madu", "kacang"] } }).carbs).toMatchObject({ totalG: 45, plannedG: 0, stops: [], carry: [] });
});

test("BR-FUE-05: teks bebas dicocokkan per kata", () => {
  const avoid = (term: string) => ({ vegetarian: false, avoid: [term] });
  expect(isAllowed(kacang, avoid("kacang tanah"))).toBe(false);
  expect(isAllowed(singkong, avoid("Umbi-umbian"))).toBe(false);
  expect(isAllowed(pisang, avoid("udang"))).toBe(true);
  expect(isAllowed(dodol, avoid("udang"))).toBe(false);
  expect(isAllowed(dodol, NO_NEEDS)).toBe(true);
});

test("item pengguna: hanya aman untuk pantangan yang sudah dicek", () => {
  const needs = { vegetarian: true, avoid: ["susu"] };
  const checked = item("9", "Gel sendiri", 22, ["saat_ride", ...checkedTags(needs)], "gel_bar");
  expect(isAllowed(checked, needs)).toBe(true);
  expect(isAllowed(checked, { vegetarian: true, avoid: ["susu", "kedelai"] })).toBe(false);
  expect(isAllowed(item("10", "Gel lain", 22, ["saat_ride"], "gel_bar"), needs)).toBe(false);
});

test("BR-FUE-06: kondisi medis → tanpa angka karbo dan ml", () => {
  expect(plan({ medical: true, durationMin: 180 })).toMatchObject({ carbs: null, medical: true, drink: { mlPerHour: null } });
});

test("BR-FUE-07: panas mulai heat index 32", () => {
  expect(plan({ heatIndexC: 31.9 }).drink.hot).toBe(false);
  expect(plan({ heatIndexC: 32 }).drink.hot).toBe(true);
});

test("FR-FUE-05: pengganti sejenis dengan karbo setara (±25%)", () => {
  const carry = plan({ stock: [pisang] }).carbs?.carry[0];
  expect(carry?.alternatives.map(({ name }) => name)).toEqual(["Gula aren", "Madu"]);
});

test("FR-FUE-02: subuh camilan ringan, sore makan lebih dulu", () => {
  expect(suggestPreRide(330, CURATED, NO_NEEDS)).toEqual({ kind: "camilan", ideas: ["Pisang ambon"] });
  expect(suggestPreRide(16 * 60, CURATED, NO_NEEDS)).toEqual({ kind: "makan", ideas: ["Singkong kukus"] });
});

test("ganti item: minuman dan gel saling menggantikan bila karbonya setara, makanan tidak", () => {
  const during = ["saat_ride"];
  const stock = [item("g", "Gel", 30, during, "gel_bar")];
  const curated = [item("m", "Isotonik", 30, during, "minuman"), item("k", "Dodol", 30, during), item("b", "Bar", 15, during, "gel_bar")];
  expect(plan({ durationMin: 90, stock, curated }).carbs?.carry[0]?.alternatives.map(({ name }) => name)).toEqual(["Isotonik"]);
});
