import { expect, test } from "vitest";
import { hiddenReason } from "./need-text";
import { createT } from "@/shared/i18n";

const t = createT("id");

const item = { contains: [], toCheck: [], isAnimal: false, hiddenByUser: false };

test("alasan disembunyikan: yang pasti lebih dulu", () => {
  expect(hiddenReason(t, { ...item, contains: ["susu"], toCheck: ["halal"], hiddenByUser: true })).toBe("Mengandung susu");
  expect(hiddenReason(t, { ...item, toCheck: ["halal"], hiddenByUser: true })).toBe("Kamu sembunyikan");
  expect(hiddenReason(t, { ...item, toCheck: ["vegetarian"], isAnimal: true })).toBe("Memuat bahan dari hewan");
  expect(hiddenReason(t, { ...item, toCheck: ["kacang", "halal", "kafein"] })).toBe("Belum terbukti halal, tanpa kafein, bebas kacang");
});
