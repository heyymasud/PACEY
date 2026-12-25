import { expect, test } from "vitest";
import { createT } from "./translate";

const en = createT("en", { "{n} sesi": "{n} {n|session|sessions}", Berat: "Hard", "Santai§nada": "Casual" });

test("isian dan bentuk jamak", () => {
  expect([1, 2].map((n) => en("{n} sesi", { n }))).toEqual(["1 session", "2 sessions"]);
  expect(createT("id")("{n} sesi", { n: 2 })).toBe("2 sesi");
});

test("yang belum diterjemahkan tampil apa adanya, dan menerjemahkan dua kali aman", () => {
  expect(en("Belum ada")).toBe("Belum ada");
  expect(en(en("Berat"))).toBe("Hard");
  expect(en(undefined)).toBeUndefined();
});

test("kata yang sama dengan arti lain", () => {
  expect([en("Santai§nada"), createT("id")("Santai§nada")]).toEqual(["Casual", "Santai"]);
});
