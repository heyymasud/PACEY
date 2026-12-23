import { expect, test } from "vitest";
import { addOthers, toFoodChoices, toFoodProfile, toNumber } from "./food-lists";

test("isian lain: huruf kecil, tanpa ganda, koma tetap memisahkan", () => {
  expect(addOthers(["kiwi"], " Ketela, kiwi ,, ")).toEqual(["kiwi", "ketela"]);
  expect(addOthers(["kiwi"], "  ")).toEqual(["kiwi"]);
});

test("profil tersimpan kembali ke centang dan isian bebas, dari kedua daftar", () => {
  expect(toFoodChoices({ vegetarian: true, allergies: ["kacang", "stroberi"], foodRestrictions: ["halal", "kiwi"] }))
    .toEqual({ diets: ["vegetarian", "halal"], allergies: ["kacang"], others: ["stroberi", "kiwi"] });
});

test("isian yang lupa ditambahkan ikut tersimpan", () => {
  expect(toFoodProfile({ diets: ["vegetarian", "kafein"], allergies: ["susu"], others: ["kiwi"] }, "Ketela"))
    .toEqual({ vegetarian: true, allergies: ["susu"], foodRestrictions: ["kafein", "kiwi", "ketela"] });
});

test("pilihan umum yang diketik di isian bebas tidak hilang saat disimpan lagi", () => {
  const saved = toFoodProfile({ diets: [], allergies: [], others: [] }, "vegetarian, halal, susu");
  expect(toFoodChoices(saved)).toEqual({ diets: ["vegetarian", "halal"], allergies: ["susu"], others: [] });
});

test("angka dengan koma Indonesia; kosong bukan nol", () => {
  expect(toNumber("70,5")).toBe(70.5);
  expect(toNumber(" ")).toBeNaN();
  expect(toNumber("abc")).toBeNaN();
});
