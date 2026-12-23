import { describe, expect, test } from "vitest";
import { findSentenceProblem, splitSentences, touchesHealth, listForbiddenWords } from "./chat-guard";

const check = (sentence: string) => findSentenceProblem(sentence, ["kacang", "Pisang ambon"]);

describe("BR-FUE-03: angka gizi tidak pernah dari AI", () => {
  test.each(["Makan 30 gram karbo per jam.", "Minum 500ml tiap jam.", "Sekitar 30–60 g per jam.", "Bawa 2 gel.", "Itu tiga puluh gram.", "Kira-kira 250 kkal.", "Karbo 60% dari makananmu.", "Minum satu gelas dulu.", "Butuh 1,5 liter."])("%s", (s) => expect(check(s)).toBe("angka_gizi"));
  test.each(["Gowes 60 menit di Zona 2.", "Jaraknya 21,3 km.", "Istirahat 2 hari.", "Minum beberapa teguk secara rutin.", "Kebugaranmu 28 dan naik."])("boleh: %s", (s) => expect(check(s)).toBeNull());
});

describe("BR-CHT-04, BR-CHT-02, BR-FUE-05", () => {
  test.each([["Kamu kemungkinan mengalami tendinitis.", "diagnosis"], ["Itu gejala asma.", "diagnosis"], ["Minum ibuprofen saja.", "obat"], ["Sesimu sudah kugeser ke Jumat.", "klaim_perubahan"], ["Programmu sudah dijeda.", "klaim_perubahan"], ["Bawa kacang rebus.", "makanan_terlarang"], ["Coba pisang ambon.", "makanan_terlarang"]])("%s", (s, problem) => expect(check(s)).toBe(problem));
  test.each(["Hindari kacang karena alergimu.", "Periksa ke dokter kalau nyerinya tajam.", "Aku usulkan geser ke Jumat.", "Kalau sudah lelah, turunkan gigi."])("boleh: %s", (s) => expect(check(s)).toBeNull());
});

test("FR-SAF-05: jawaban yang menyentuh kesehatan dikenali", () => {
  expect(touchesHealth("Lututmu nyeri di mana?")).toBe(true);
  expect(touchesHealth("Zona 2 itu santai.")).toBe(false);
});

test("kalimat dipotong utuh; desimal dan nomor daftar tidak", () => {
  expect(splitSentences("Halo! Bebanmu 1.5 kali. Lalu")).toEqual({ sentences: ["Halo! ", "Bebanmu 1.5 kali. "], rest: "Lalu" });
  expect(splitSentences("1. Pelan dulu.\n2. Minum")).toEqual({ sentences: ["1. Pelan dulu.\n"], rest: "2. Minum" });
});

describe("BR-FUE-05: pantangan profil dan item yang belum pasti", () => {
  const forbidden = [...listForbiddenWords(["vegetarian", "halal", "kacang"]), "Dodol", "Roti (selai kacang)"];
  test.each(["Makan dada ayam rebus setelah gowes.", "Sate babi juga boleh.", "Bawa Dodol saat gowes.", "Tidak masalah, makan kacang saja.", "Coba roti selai kacang.", "Jangan lupa makan ayam.", "Kalau tidak bisa pagi, makan sate dulu.", "Jangan lupa bawa kacang."])("%s", (sentence) => expect(findSentenceProblem(sentence, forbidden)).toBe("makanan_terlarang"));
  test.each(["Hindari daging.", "Jangan makan ayam.", "Kamu tidak boleh makan kacang.", "Coba pisang."])("boleh: %s", (sentence) => expect(findSentenceProblem(sentence, forbidden)).toBeNull());
});
