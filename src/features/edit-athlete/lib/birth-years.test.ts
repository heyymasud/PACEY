import { expect, test } from "vitest";
import { birthYears, matchYears } from "./birth-years";

test("dari yang pasti 18 tahun sampai 100 tahun", () => {
  const years = birthYears(2026);
  expect([years[0], years.at(-1)]).toEqual(["2007", "1926"]);
});

test("menyaring dari potongan tahun; kosong atau utuh menampilkan semua", () => {
  const years = birthYears(2026);
  expect(matchYears(years, "90")).toEqual(["1990"]);
  expect(matchYears(years, "")).toEqual(years);
  expect(matchYears(years, "1990")).toEqual(years);
  expect(matchYears(years, "2015")).toEqual([]);
});
