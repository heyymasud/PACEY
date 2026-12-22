import { expect, test } from "vitest";
import { splitAllergies, splitList, toNumber } from "./food-lists";

test("daftar bebas dipisah koma, yang kosong dibuang", () => {
  expect(splitList(" babi, kopi ,, ")).toEqual(["babi", "kopi"]);
});

test("alergi tersimpan kembali ke centang dan isian bebas", () => {
  expect(splitAllergies(["kacang", "stroberi", "susu"])).toEqual({ common: ["kacang", "susu"], other: "stroberi" });
});

test("angka dengan koma Indonesia; kosong bukan nol", () => {
  expect(toNumber("70,5")).toBe(70.5);
  expect(toNumber(" ")).toBeNaN();
  expect(toNumber("abc")).toBeNaN();
});
