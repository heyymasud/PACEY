import { expect, test } from "vitest";
import { formatAmount, formatGrams } from "./format";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("takaran nyata mengikuti jumlah porsinya", () => {
  const amount = (portions: number, portionDesc: string) => formatAmount(t, { portions, portionDesc });
  expect([amount(0.5, "1 saset (50 ml)"), amount(1, "1 buah sedang"), amount(2.5, "1 botol"), amount(0.5, "2 iris (40 g)"), amount(0.5, "25 g"), amount(1.25, "1 botol")]).toEqual(["½ saset (25 ml)", "1 buah sedang", "2½ botol", "1 iris (20 g)", "12,5 g", "1¼ botol"]);
  // Tulisan bebas pengguna: tidak ditebak.
  expect([amount(2, "¾ gelas (100 g)"), amount(2, "1 1/2 gelas"), amount(0.5, "1 bungkus (isi 2)")]).toEqual(["2 porsi (1 porsi = ¾ gelas (100 g))", "2 porsi (1 porsi = 1 1/2 gelas)", "½ porsi (1 porsi = 1 bungkus (isi 2))"]);
});

test("gram memakai koma desimal", () => {
  expect(formatGrams(t, 9.2)).toBe("9,2 g");
});
