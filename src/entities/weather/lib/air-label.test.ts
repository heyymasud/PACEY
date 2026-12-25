import { expect, test } from "vitest";
import { airLabel } from "./air-label";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("kategori US AQI di tiap batas", () => {
  expect([50, 51, 150, 151, 200, 201, 301].map((aqi) => airLabel(t, aqi))).toEqual(["baik", "sedang", "kurang sehat untuk yang sensitif", "tidak sehat", "tidak sehat", "sangat tidak sehat", "berbahaya"]);
});
