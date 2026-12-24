import { expect, test } from "vitest";
import type { Message } from "../model/types";
import { groupByDay } from "./day-groups";

const at = (...parts: [number, number, number, number, number]) => new Date(...parts).toISOString();
const message = (id: string, createdAt: string): Message => ({ id, role: "user", kind: "biasa", content: id, health: false, createdAt, ride: null, cards: [], rating: null });

test("pesan dikelompokkan per hari menurut jam perangkat, urutannya tetap", () => {
  const groups = groupByDay([message("1", at(2026, 11, 23, 23, 59)), message("2", at(2026, 11, 24, 0, 1)), message("3", at(2026, 11, 24, 7, 5))]);
  expect(groups.map(({ day, messages }) => [day, messages.map(({ id }) => id)])).toEqual([["2026-12-23", ["1"]], ["2026-12-24", ["2", "3"]]]);
});

test("jawaban yang datang setelah tengah malam masuk ke hari pertanyaannya, tanpa hari ganda", () => {
  const groups = groupByDay([message("1", at(2026, 11, 23, 23, 59)), message("2", at(2026, 11, 24, 0, 1)), message("3", at(2026, 11, 23, 23, 59))]);
  expect(groups.map(({ day }) => day)).toEqual(["2026-12-23", "2026-12-24"]);
});
