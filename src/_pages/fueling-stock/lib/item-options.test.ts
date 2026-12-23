import { expect, test } from "vitest";
import type { FuelItem } from "@/entities/fuel-item";
import { groupNote, itemOptions, parseGrams } from "./item-options";

const item = (id: string, name: string, values: Partial<FuelItem> = {}): FuelItem => ({ id, name, kind: "makanan", carbG: 12, portionDesc: "1 buah", own: false, inStock: false, allowed: true, ...values });

test("disaring jenis dan kata kunci, stok di atas", () => {
  const items = [item("1", "Pisang ambon"), item("2", "Sale pisang", { inStock: true }), item("3", "Dodol"), item("4", "Gel pisang", { kind: "gel_bar" })];
  expect(itemOptions(items, "makanan", " PISANG ", []).map(({ label }) => label)).toEqual(["Sale pisang", "Pisang ambon"]);
});

test("item yang labelnya belum dicek ditandai", () => {
  expect(itemOptions([item("1", "Gel", { allowed: false })], "makanan", "", ["kacang"])[0]?.help).toContain("belum dicek untuk kacang");
});

test("judul kelompok: isi stok, jumlah item, atau jumlah yang cocok", () => {
  const options = itemOptions([item("1", "Pisang ambon"), item("2", "Madu"), item("3", "Dodol")], "makanan", "", []);
  expect(groupNote(options, ["1", "3", "99"], false)).toBe("2 dari 3 dicentang: Pisang ambon, Dodol");
  expect(groupNote(options, [], false)).toBe("3 item");
  expect(groupNote(options, ["1"], true)).toBe("3 cocok");
});

test("gram dengan koma", () => {
  expect(parseGrams("22,5")).toBe(22.5);
  expect(parseGrams(" ")).toBeNaN();
  expect(parseGrams("dua")).toBeNaN();
});
