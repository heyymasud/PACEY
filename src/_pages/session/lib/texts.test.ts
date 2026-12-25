import { expect, test } from "vitest";
import { createT } from "@/shared/i18n";
import { describeMove } from "./texts";

const t = createT("id");

test("hari tujuan", () => {
  expect(describeMove(t, { date: "2026-12-24", swapKind: "endurance" })).toEqual({ label: "Kamis, 24 Desember", help: "Bertukar dengan Endurance santai" });
});
