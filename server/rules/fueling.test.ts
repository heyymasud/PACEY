import { expect, test } from "vitest";
import { type FuelInput, planFueling } from "./fueling";
import { checkedTags, type FoodNeeds, freeTextTerms, type FuelItem, isAllowed, judgeFood, needTerms, suggestPreRide, visibilityTags } from "./fueling-food";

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

const plan = (values: Partial<FuelInput>) => planFueling({ level: "standar", durationMin: 90, stock: [], curated: CURATED, needs: NO_NEEDS, medical: false, avgSpeedKmh: 18, heatIndexC: null, fluid: FLUID, ...values });

test("AC-FUE-04: sesi 45 menit hanya minum", () => {
  expect(plan({ durationMin: 45, stock: [pisang] })).toEqual({ carbs: null, medical: false, drink: { sipEveryMin: [15, 20], mlPerHour: [400, 800], hot: false } });
});

test("AC-FUE-01: sesi 90 menit ±30 g/jam dari stok, per menit dan km", () => {
  const { carbs } = plan({ stock: [pisang] });
  expect(carbs).toMatchObject({ gPerHour: 30, isMaximum: false, totalG: 45, plannedG: 48, usesDefaults: false });
  expect(carbs?.stops).toMatchObject([{ minute: 30, km: 9, name: "Pisang ambon", portions: 2 }, { minute: 60, km: 18, portions: 2 }]);
  expect(carbs?.carry).toMatchObject([{ itemId: "1", portions: 4 }]);
});

test("BR-FUE-02: Terlatih menaikkan batas hanya di atas 150 menit dan hanya dengan sumber fruktosa", () => {
  const madu90 = { ...madu, tags: [...madu.tags, "fruktosa"] };
  const gel = item("9", "Gel", 30, ["saat_ride"], "gel_bar");
  const trained = (values: Partial<FuelInput>) => plan({ level: "terlatih", ...values }).carbs;
  expect(plan({ durationMin: 200, stock: [madu90, gel] }).carbs).toMatchObject({ gPerHour: 60, trained: null });
  expect(trained({ durationMin: 150, stock: [madu90, gel] })).toMatchObject({ gPerHour: 60, trained: null });
  expect(trained({ durationMin: 90, stock: [madu90] })).toMatchObject({ gPerHour: 30, trained: null });
  expect(trained({ durationMin: 200, stock: [gel] })).toMatchObject({ gPerHour: 60, trained: "tanpa_fruktosa" });
  expect(trained({ durationMin: 200, stock: [gel, dodol, item("8", "Bar", 20, ["saat_ride"]), madu90] })).toMatchObject({ gPerHour: 90, trained: "berlaku" });
  expect(plan({ level: "terlatih", durationMin: 200, medical: true, stock: [madu90] }).carbs).toBeNull();
  for (const stock of [[madu90], [madu90, gel], [gel, madu90, dodol], [gel, dodol]]) {
    for (let durationMin = 155; durationMin <= 300; durationMin += 5) {
      const stops = trained({ durationMin, stock })?.stops ?? [];
      const gramsIn = (end: number, ids: string[]) => stops.filter(({ minute, itemId }) => minute > end - 60 && minute <= end && ids.includes(itemId)).reduce((sum, { itemId, portions }) => sum + portions * (stock.find(({ id }) => id === itemId)?.carbG ?? 0), 0);
      for (const { minute } of stops) {
        expect(gramsIn(minute, stock.map(({ id }) => id))).toBeLessThanOrEqual(90);
        expect(gramsIn(minute, stock.filter(({ tags }) => !tags.includes("fruktosa")).map(({ id }) => id))).toBeLessThanOrEqual(60);
      }
    }
  }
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
      // Batas maksimal boleh kurang (menit terakhir kosong, porsi besar tidak muat), tidak boleh lebih.
      if (carbs.isMaximum) expect(carbs.plannedG / carbs.totalG, label).toBeGreaterThan(0.5);
      else expect(Math.abs(carbs.plannedG - carbs.totalG), label).toBeLessThanOrEqual(13);
      if (carbs.isMaximum) {
        const gramsOf = ({ itemId, portions }: { itemId: string; portions: number }) => portions * (stock.find(({ id }) => id === itemId)?.carbG ?? 0);
        for (const { minute: end } of carbs.stops) {
          const inHour = carbs.stops.filter(({ minute }) => minute > end - 60 && minute <= end).reduce((sum, stop) => sum + gramsOf(stop), 0);
          expect(inHour, `${label} menit ${end}`).toBeLessThanOrEqual(60);
        }
      }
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
  const checked = item("9", "Gel sendiri", 22, ["saat_ride", ...checkedTags(needTerms(needs))], "gel_bar");
  expect(isAllowed(checked, needs)).toBe(true);
  expect(isAllowed(checked, { vegetarian: true, avoid: ["susu", "kedelai"] })).toBe(false);
  expect(isAllowed(item("10", "Gel lain", 22, ["saat_ride"], "gel_bar"), needs)).toBe(false);
});

test("pantangan yang dicentang dan diketik lagi hanya dihitung sekali", () => {
  expect(needTerms({ vegetarian: false, avoid: ["Kacang", " kacang ", "udang"] })).toEqual(["kacang", "udang"]);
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

test("BR-FUE-08: minuman diteguk sepanjang jalan, tidak masuk jadwal makan, dan karbonya ikut batas per jam", () => {
  const isotonik = item("m", "Isotonik", 30, ["saat_ride"], "minuman");
  const gel = item("g", "Gel", 30, ["saat_ride"], "gel_bar");
  const long = plan({ durationMin: 165, stock: [pisang, gel, isotonik] }).carbs;
  expect(long?.drink).toMatchObject({ itemId: "m", portions: 2.5, minutesPerPortion: 60, sipsPerPortion: 4 });
  expect(long?.stops).toMatchObject([{ minute: 30, itemId: "1", portions: 1 }, { minute: 60, itemId: "g", portions: 0.5 }, { minute: 90, itemId: "1" }, { minute: 120, itemId: "g" }, { minute: 150, itemId: "1" }]);
  expect(long?.carry).toMatchObject([{ itemId: "1", portions: 3 }, { itemId: "g", portions: 1 }, { itemId: "m", portions: 2.5 }]);
  // Minuman saja sudah cukup untuk ±30 g/jam; yang lebih manis dihabiskan lebih lama.
  expect(plan({ durationMin: 90, stock: [isotonik, pisang] }).carbs).toMatchObject({ plannedG: 45, stops: [], carry: [{ itemId: "m", portions: 1.5 }] });
  expect(plan({ durationMin: 90, stock: [{ ...isotonik, carbG: 40 }] }).carbs?.drink).toMatchObject({ minutesPerPortion: 80, portions: 1 });
  // Hanya satu jenis minuman; yang lain jadi pengganti.
  expect(plan({ durationMin: 90, stock: [isotonik, { ...isotonik, id: "m2", name: "Lain" }] }).carbs).toMatchObject({ carry: [{ itemId: "m", alternatives: [{ id: "m2" }] }] });

  // Kemasan besar tetap masuk rencana, dibagi per seperempat.
  expect(plan({ durationMin: 60, stock: [{ ...isotonik, carbG: 120 }] }).carbs).toMatchObject({ plannedG: 30, carry: [{ itemId: "m", portions: 0.25 }] });
  // Tidak terpotong batas jumlah item, dan makanan yang lebih besar dari sisa jatah dibagi dua.
  expect(plan({ durationMin: 165, stock: [pisang, gula, dodol, isotonik] }).carbs?.drink?.itemId).toBe("m");
  expect(plan({ durationMin: 180, stock: [{ ...isotonik, carbG: 40 }, item("b", "Bar", 25, ["saat_ride"], "gel_bar")] }).carbs?.stops[0]).toMatchObject({ itemId: "b", portions: 0.5 });
  // Gel tidak ditawari minuman kedua, yang akan menghapus salah satunya dari rencana.
  const swaps = plan({ durationMin: 180, stock: [isotonik, gel], curated: [item("n", "Isotonik lain", 30, ["saat_ride"], "minuman")] }).carbs?.carry ?? [];
  expect(swaps.find(({ itemId }) => itemId === "g")?.alternatives).toEqual([]);
  expect(swaps.find(({ itemId }) => itemId === "m")?.alternatives.map(({ id }) => id)).toEqual(["n"]);

  for (const level of ["standar", "terlatih"] as const) for (const drinkG of [6, 13, 16, 24, 30, 40, 75, 200]) for (const foods of [[], [pisang], [pisang, gel], [gel, { ...madu, tags: [...madu.tags, "fruktosa"] }]]) {
    const stock = [...foods, { ...isotonik, carbG: drinkG }];
    for (let durationMin = 60; durationMin <= 300; durationMin += 5) {
      const { carbs } = plan({ level, durationMin, stock });
      const label = `${level} ${drinkG} ${foods.length} ${durationMin}`;
      if (!carbs) throw new Error(label);
      expect(carbs.stops.some(({ itemId }) => itemId === "m"), label).toBe(false);
      if (carbs.drink) expect((carbs.drink.minutesPerPortion / carbs.drink.sipsPerPortion) % 5, label).toBe(0);
      if (carbs.drink) expect(carbs.drink.portions * carbs.drink.minutesPerPortion, label).toBeLessThanOrEqual(durationMin);
      if (!carbs.isMaximum) { expect(carbs.plannedG, label).toBeLessThanOrEqual(carbs.totalG + 13); continue; }
      const drinkPerHour = carbs.drink ? (drinkG * 60) / carbs.drink.minutesPerPortion : 0;
      for (const { minute: end } of carbs.stops) {
        const eaten = carbs.stops.filter(({ minute }) => minute > end - 60 && minute <= end).reduce((sum, { itemId, portions }) => sum + portions * (stock.find(({ id }) => id === itemId)?.carbG ?? 0), 0);
        expect(eaten + drinkPerHour, `${label} menit ${end}`).toBeLessThanOrEqual(carbs.gPerHour + 0.001);
      }
    }
  }
});

const HALAL: FoodNeeds = { vegetarian: false, avoid: ["halal"] };
const pocari = item("20", "Pocari Sweat", 30, ["saat_ride", "aman:halal", "aman:kafein"], "minuman");
const fitbar = item("21", "Fitbar", 15, ["saat_ride", "gluten", "susu", "hewani", "aman:halal"], "gel_bar");

test("BR-FUE-05: tiap pantangan harus terbukti sendiri-sendiri", () => {
  expect(isAllowed(pocari, HALAL)).toBe(true);
  expect(isAllowed(pisang, HALAL)).toBe(true);
  expect(judgeFood(dodol, HALAL)).toMatchObject({ allowed: false, contains: [], toCheck: ["halal"] });
  expect(judgeFood(pocari, { vegetarian: false, avoid: ["halal", "kacang"] })).toMatchObject({ allowed: false, toCheck: ["kacang"] });
});

test("koreksi pengguna: berlaku untuk pantangan yang dicek saja, dan bisa disembunyikan", () => {
  const checked = { ...dodol, tags: [...dodol.tags, ...visibilityTags({ hidden: false, checkedFor: ["halal"] })] };
  expect(isAllowed(checked, HALAL)).toBe(true);
  expect(judgeFood(checked, { vegetarian: false, avoid: ["halal", "susu"] })).toMatchObject({ allowed: false, toCheck: ["susu"] });
  const hidden = { ...pisang, tags: [...pisang.tags, ...visibilityTags({ hidden: true, checkedFor: [] })] };
  expect(judgeFood(hidden, NO_NEEDS)).toMatchObject({ allowed: false, hiddenByUser: true });
  expect(plan({ stock: [hidden], curated: [hidden, gula] }).carbs?.carry.map(({ name }) => name)).toEqual(["Gula aren"]);
});

test("alergen yang jelas ada tidak bisa dikalahkan pengecekan pengguna, kecuali item sendiri", () => {
  const needs = { vegetarian: false, avoid: ["susu"] };
  const checked = { ...fitbar, tags: [...fitbar.tags, ...checkedTags(["susu"])] };
  expect(judgeFood(checked, needs)).toMatchObject({ allowed: false, contains: ["susu"] });
  const own = { ...item("22", "Roti tanpa susu", 20, ["saat_ride", "aman:susu"]), own: true };
  expect(isAllowed(own, needs)).toBe(true);
  expect(judgeFood({ ...own, tags: ["saat_ride"] }, needs)).toMatchObject({ contains: [], toCheck: ["susu"] });
});

test("bahan hewani: vegetarian boleh memutuskan sendiri", () => {
  const needs = { vegetarian: true, avoid: [] };
  expect(judgeFood(madu, needs)).toMatchObject({ allowed: false, contains: [], toCheck: ["vegetarian"], isAnimal: true });
  expect(isAllowed({ ...madu, tags: [...madu.tags, ...checkedTags(["vegetarian"])] }, needs)).toBe(true);
});

test("hanya isian di luar pilihan tetap yang tidak bisa dipastikan", () => {
  expect(freeTextTerms({ vegetarian: true, avoid: ["halal", "kacang", "Ketela"] })).toEqual(["ketela"]);
});

test("cocok sebagian: tetap disembunyikan tetapi bisa dicek; tag teknis bukan nama bahan", () => {
  const judge = (term: string) => judgeFood(pisang, { vegetarian: false, avoid: [term] });
  expect(judge("buah naga")).toMatchObject({ allowed: false, contains: [], toCheck: ["buah naga"] });
  expect(judge("pisang ambon")).toMatchObject({ allowed: false, contains: ["pisang ambon"] });
  expect(judge("bahan pengawet").allowed).toBe(true);
  expect(isAllowed(madu, { vegetarian: false, avoid: ["vegan"] })).toBe(false);
});
