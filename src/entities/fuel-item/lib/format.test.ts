import { expect, test } from "vitest";
import { formatGrams, formatPortions } from "./format";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("porsi utuh dan setengah", () => {
  expect([0.5, 1, 2.5].map((portions) => formatPortions(t, portions))).toEqual(["½ porsi", "1 porsi", "2½ porsi"]);
});

test("gram memakai koma desimal", () => {
  expect(formatGrams(t, 9.2)).toBe("9,2 g");
});
