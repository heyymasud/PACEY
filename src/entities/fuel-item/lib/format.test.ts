import { expect, test } from "vitest";
import { formatGrams, formatPortions } from "./format";

test("porsi utuh dan setengah", () => {
  expect([0.5, 1, 2.5].map(formatPortions)).toEqual(["½ porsi", "1 porsi", "2½ porsi"]);
});

test("gram memakai koma desimal", () => {
  expect(formatGrams(9.2)).toBe("9,2 g");
});
