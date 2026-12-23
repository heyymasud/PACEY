// Butuh DB termigrasi (005h).
import { afterAll, beforeEach, expect, test } from "vitest";
import { closeDb, withUser } from "../db";
import { createTestUser, deleteTestUsers } from "../db/test-user";
import type { SessionKind } from "../rules/program";
import { SessionNotFoundError } from "../session/errors";
import { loadSession } from "../session";
import { addFuelItem, fuelItemSchema, loadFuelItems, readFluidTable, saveFuelStock, saveFuelVisibility, swapFuelStock, UnknownFuelItemError } from "./index";

const NOW = new Date("2026-12-22T00:30:00Z"); // Selasa 07.30 WIB
const GEL = { name: "Gel sendiri", kind: "gel_bar" as const, carbGPerPortion: 22, portionDesc: "1 saset", checkedFor: [] as string[] };
const users: string[] = [];
let userId: string;

const setProfile = (values: { vegetarian?: boolean; allergies?: string[]; food_restrictions?: string[]; ride_time?: string }) => withUser(userId, (trx) => trx.insertInto("profile").values({ user_id: userId, ...values }).onConflict((oc) => oc.column("user_id").doUpdateSet(values)).execute());
const itemNamed = async (name: string) => (await loadFuelItems(userId)).items.find((item) => item.name === name)?.id ?? "0";
const addSession = (kind: SessionKind, duration_min: number, date = "2026-12-22") => withUser(userId, async (trx) => {
  const { id } = await trx.insertInto("program_week").values({ user_id: userId, week_start: "2026-12-21", phase: "bangun", explanation: "x", source: "fallback", week_in_cycle: 1 })
    .onConflict((oc) => oc.columns(["user_id", "week_start"]).doUpdateSet({ explanation: "x" })).returning("id").executeTakeFirstOrThrow();
  const category = kind === "istirahat" ? "istirahat" : "santai";
  return (await trx.insertInto("session").values({ program_week_id: id, user_id: userId, date, kind, category, duration_min, zone_target: kind === "istirahat" ? null : 2, explanation: "x" }).returning("id").executeTakeFirstOrThrow()).id;
});

beforeEach(async () => { users.push((userId = await createTestUser())); });
afterAll(async () => {
  await deleteTestUsers(users);
  await closeDb();
});

test("AC-FUE-01: sesi 90 menit memakai stok, jadwal menit & km dari median ride sejenis", async () => {
  await saveFuelStock(userId, [await itemNamed("Pisang ambon")]);
  const id = await addSession("endurance", 90);
  await withUser(userId, async (trx) => {
    await trx.insertInto("activity").values([4, 5, 9].map((avg_speed_ms, i) => ({ user_id: userId, intervals_id: `r${i}`, start_at: new Date(NOW.getTime() + i), date_local: "2026-12-22", type: "Ride", is_cycling: true, moving_time_s: 3600, avg_speed_ms, session_id: id }))).execute();
  });
  const { fueling } = await loadSession(userId, id, NOW);
  expect(fueling?.plan.carbs).toMatchObject({ gPerHour: 30, totalG: 45, usesDefaults: false, stops: [{ minute: 30, km: 9, name: "Pisang ambon" }, { minute: 60, km: 18 }] });
  expect(fueling?.preRide.kind).toBe("camilan"); // jam gowes bawaan 05.30
});

test("AC-FUE-04, EC-FUE-01/02: 45 menit hanya minum; stok kosong dan pengguna baru tetap dapat rencana per menit", async () => {
  expect((await loadSession(userId, await addSession("endurance", 45), NOW)).fueling?.plan.carbs).toBeNull();
  const { fueling } = await loadSession(userId, await addSession("ride_panjang", 90, "2026-12-26"), NOW);
  expect(fueling?.plan.carbs).toMatchObject({ usesDefaults: true, stops: [{ minute: 30, km: null }, { minute: 60, km: null }] });
});

test("AC-FUE-02: seed asli, vegetarian + kacang → hanya bahan tunggal nonhewani", async () => {
  await setProfile({ vegetarian: true, allergies: ["kacang"] });
  const { items, needs } = await loadFuelItems(userId);
  expect(items.filter(({ allowed }) => allowed).map(({ name }) => name)).toEqual(["Pisang ambon", "Gula aren", "Singkong kukus", "Ubi kuning kukus", "Kentang kukus", "Nasi putih"]);
  expect(items.filter(({ allowed }) => !allowed)).toHaveLength(14);
  expect(needs).toEqual(["vegetarian", "kacang"]);
});

test("item sendiri: masuk stok; label belum dicek → tidak masuk rencana", async () => {
  await setProfile({ allergies: ["susu"] });
  const id = await addSession("endurance", 90);
  await addFuelItem(userId, GEL);
  expect((await loadFuelItems(userId)).items.find(({ name }) => name === GEL.name)).toMatchObject({ own: true, inStock: true, allowed: false });
  expect((await loadSession(userId, id, NOW)).fueling?.plan.carbs?.usesDefaults).toBe(true);
  await addFuelItem(userId, { ...GEL, name: "Gel dicek", checkedFor: ["susu"] });
  expect((await loadSession(userId, id, NOW)).fueling?.plan.carbs?.carry).toMatchObject([{ name: "Gel dicek" }]);
});

test("FR-FUE-05: pengganti langsung dipakai walau stok banyak; mencentang item lain tidak mengubah urutannya", async () => {
  const names = ["Pisang ambon", "Gula aren", "Madu", "Sale pisang"];
  const stock = await Promise.all(names.map(itemNamed));
  await saveFuelStock(userId, stock);
  const id = await addSession("endurance", 120);
  await swapFuelStock(userId, await itemNamed("Pisang ambon"), await itemNamed("Dodol"));
  const carried = async () => (await loadSession(userId, id, NOW)).fueling?.plan.carbs?.carry.map(({ name }) => name);
  expect(await carried()).toEqual(["Dodol", "Gula aren", "Madu"]);
  await saveFuelStock(userId, (await loadFuelItems(userId)).items.filter(({ inStock }) => inStock).map((item) => item.id));
  expect(await carried()).toEqual(["Dodol", "Gula aren", "Madu"]);
  await expect(swapFuelStock(userId, "1", "999999999")).rejects.toBeInstanceOf(UnknownFuelItemError);
});

test("FR-FUE-05: ganti satu item bawaan saat stok kosong tidak membuang item bawaan lainnya", async () => {
  const id = await addSession("endurance", 90);
  const carried = async () => (await loadSession(userId, id, NOW)).fueling?.plan.carbs?.carry.map(({ name }) => name) ?? [];
  const [first = "", ...others] = await carried();
  expect(others.length).toBeGreaterThan(0);
  await swapFuelStock(userId, await itemNamed(first), await itemNamed("Dodol"));
  expect(await carried()).toEqual(expect.arrayContaining(["Dodol", ...others]));
  expect(await carried()).not.toContain(first);
});

test("isolasi: item dan sesi pengguna lain tidak terlihat dan tidak bisa dipakai; stok lama utuh", async () => {
  const { id } = await addFuelItem(userId, GEL);
  const sessionId = await addSession("endurance", 90);
  const other = await createTestUser();
  users.push(other);
  expect((await loadFuelItems(other)).items.some((item) => item.id === id)).toBe(false);
  await expect(saveFuelStock(other, [id])).rejects.toBeInstanceOf(UnknownFuelItemError);
  await expect(loadSession(other, sessionId, NOW)).rejects.toBeInstanceOf(SessionNotFoundError);
  await expect(saveFuelStock(userId, ["999999999"])).rejects.toBeInstanceOf(UnknownFuelItemError);
  expect((await loadFuelItems(userId)).items.filter(({ inStock }) => inStock)).toHaveLength(1);
});

test("BR-FUE-06: kondisi medis dari skrining → tanpa angka", async () => {
  await withUser(userId, (trx) => trx.insertInto("screening").values({ user_id: userId, questionnaire_version: "1", answers: "{}", result: "berisiko", has_medical_condition: true }).execute());
  expect((await loadSession(userId, await addSession("endurance", 90), NOW)).fueling?.plan).toMatchObject({ medical: true, carbs: null, drink: { mlPerHour: null } });
});

test("hari istirahat tanpa fueling dan tidak bisa diubah", async () => {
  expect(await loadSession(userId, await addSession("istirahat", 0), NOW)).toMatchObject({ fueling: null, canChange: false, moveOptions: [], card: null });
});

test("isian item divalidasi; tabel cairan terisi", async () => {
  expect(fuelItemSchema.safeParse({ ...GEL, carbGPerPortion: 0 }).success).toBe(false);
  expect(fuelItemSchema.safeParse({ ...GEL, carbGPerPortion: 201 }).success).toBe(false);
  expect(fuelItemSchema.safeParse({ ...GEL, name: "  " }).success).toBe(false);
  expect(fuelItemSchema.safeParse({ ...GEL, kind: undefined }).error?.issues[0]).toMatchObject({ path: ["kind"], message: "Pilih kelompoknya." });
  expect(await readFluidTable()).toEqual({ sip_every_min: [15, 20], ml_per_h: [400, 800], hot_heat_index_c: 32 });
});

test("kelompok: item pengguna masuk kelompok pilihannya, produk terkurasi terbagi minuman dan gel & bar", async () => {
  const { id } = await addFuelItem(userId, { ...GEL, name: "Es teh manis", kind: "minuman" });
  const { items } = await loadFuelItems(userId);
  expect(items.find((item) => item.id === id)?.kind).toBe("minuman");
  expect(items.find(({ name }) => name === "EJ Sport gel")).toMatchObject({ kind: "gel_bar", carbG: 30 });
  expect(items.filter(({ own, kind }) => !own && kind === "minuman")).toHaveLength(5);
});

const visibleNames = async () => (await loadFuelItems(userId)).items.filter(({ allowed }) => allowed).map(({ name }) => name);

test("halal saja: semua produk terbukti tampil, makanan olahan belum; tanpa kafein: hanya minuman", async () => {
  await setProfile({ food_restrictions: ["halal"] });
  const names = await visibleNames();
  expect(names).toEqual(expect.arrayContaining(["Pocari Sweat 500 ml", "Pocari Sweat bubuk", "Isoplus Coco 350 ml", "Mizone Activ Lychee Lemon 500 ml", "YOU C1000 Orange Water 500 ml", "Fitbar Fruits Delight", "EJ Sport gel"]));
  expect(names).toHaveLength(14);
  expect(names).not.toContain("Dodol");
  await setProfile({ food_restrictions: ["kafein"] });
  const decaf = await visibleNames();
  expect(decaf).toContain("Pocari Sweat 500 ml");
  expect(decaf).not.toContain("EJ Sport gel");
});

test("isian bebas mengenali nama lain bahan", async () => {
  await setProfile({ food_restrictions: ["ketela"] });
  const { items, freeText } = await loadFuelItems(userId);
  expect(freeText).toEqual(["ketela"]);
  expect(items.find(({ name }) => name === "Singkong kukus")).toMatchObject({ allowed: false, contains: ["ketela"] });
});

test("koreksi item: tersimpan, dicek ulang saat pantangan bertambah, dan tidak menghapus pengecekan lama", async () => {
  await setProfile({ food_restrictions: ["halal"] });
  const itemId = await itemNamed("Dodol");
  await saveFuelVisibility(userId, { itemId, hidden: false, checkedFor: ["halal", "susu"] });
  expect(await visibleNames()).toContain("Dodol");
  await saveFuelVisibility(userId, { itemId, hidden: true, checkedFor: [] });
  expect(await visibleNames()).not.toContain("Dodol");
  await saveFuelVisibility(userId, { itemId, hidden: false, checkedFor: [] });
  expect(await visibleNames()).toContain("Dodol");
  await setProfile({ food_restrictions: ["halal"], allergies: ["susu"] });
  expect((await loadFuelItems(userId)).items.find(({ id }) => id === itemId)).toMatchObject({ allowed: false, toCheck: ["susu"] });
});

test("isolasi: koreksi tidak memengaruhi pengguna lain dan item orang lain ditolak", async () => {
  const { id } = await addFuelItem(userId, GEL);
  const itemId = await itemNamed("Pisang ambon");
  await saveFuelVisibility(userId, { itemId, hidden: true, checkedFor: [] });
  const other = await createTestUser();
  users.push(other);
  expect((await loadFuelItems(other)).items.find((item) => item.id === itemId)?.allowed).toBe(true);
  await expect(saveFuelVisibility(other, { itemId: id, hidden: true, checkedFor: [] })).rejects.toBeInstanceOf(UnknownFuelItemError);
});

test("item sendiri: pantangan yang tidak ikut dikonfirmasi tetap harus dicek", async () => {
  await setProfile({ allergies: ["kacang", "susu"] });
  const { id } = await addFuelItem(userId, { ...GEL, checkedFor: ["kacang"] });
  expect((await loadFuelItems(userId)).items.find((item) => item.id === id)).toMatchObject({ allowed: false, toCheck: ["susu"] });
});
