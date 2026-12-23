import { expect, test } from "vitest";
import { hiddenReason } from "./need-text";

const item = { contains: [], toCheck: [], isAnimal: false, hiddenByUser: false };

test("alasan disembunyikan: yang pasti lebih dulu", () => {
  expect(hiddenReason({ ...item, contains: ["susu"], toCheck: ["halal"], hiddenByUser: true })).toBe("Mengandung susu");
  expect(hiddenReason({ ...item, toCheck: ["halal"], hiddenByUser: true })).toBe("Kamu sembunyikan");
  expect(hiddenReason({ ...item, toCheck: ["vegetarian"], isAnimal: true })).toBe("Memuat bahan dari hewan");
  expect(hiddenReason({ ...item, toCheck: ["kacang", "halal", "kafein"] })).toBe("Belum terbukti halal, tanpa kafein, bebas kacang");
});
