import { expect, test } from "vitest";
import type { FuelItem } from "@/entities/fuel-item";
import { groupNote, itemOptions, parseGrams } from "./item-options";
import { createT } from "@/shared/i18n";

const t = createT("id");

const item = (id: string, name: string, values: Partial<FuelItem> = {}): FuelItem => ({ id, name, kind: "makanan", carbG: 12, portionDesc: "1 buah", own: false, inStock: false, allowed: true, hiddenByUser: false, contains: [], toCheck: [], isAnimal: false, ...values });

test("disaring jenis dan kata kunci, stok di atas", () => {
  const items = [item("1", "Pisang ambon"), item("2", "Sale pisang", { inStock: true }), item("3", "Dodol"), item("4", "Gel pisang", { kind: "gel_bar" })];
  expect(itemOptions(t, items, "makanan", " PISANG ").map(({ label }) => label)).toEqual(["Sale pisang", "Pisang ambon"]);
});

test("item yang disembunyikan tidak masuk kelompoknya", () => {
  expect(itemOptions(t, [item("1", "Dodol", { allowed: false })], "makanan", "")).toEqual([]);
});

test("judul kelompok: isi stok, jumlah item, atau jumlah yang cocok", () => {
  const options = itemOptions(t, [item("1", "Pisang ambon"), item("2", "Madu"), item("3", "Dodol")], "makanan", "");
  expect(groupNote(t, options, ["1", "3", "99"], false)).toBe("2 dari 3 dicentang: Pisang ambon, Dodol");
  expect(groupNote(t, options, [], false)).toBe("3 item");
  expect(groupNote(t, options, ["1"], true)).toBe("3 cocok");
});

test("gram dengan koma", () => {
  expect(parseGrams("22,5")).toBe(22.5);
  expect(parseGrams(" ")).toBeNaN();
  expect(parseGrams("dua")).toBeNaN();
});
