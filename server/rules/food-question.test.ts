import { describe, expect, test } from "vitest";
import { findSentenceProblem, listForbiddenWords } from "./chat-guard";
import { asksAboutFood, findAvoidedFood, keepsPainQuestion } from "./food-question";

const DRINK = "Saya habis ride ini minum kuku bima susu es apa oke?";
const find = (message: string, ...avoid: string[]) => findAvoidedFood(message, listForbiddenWords(avoid));

test("mengenali pertanyaan makan dan minum", () => {
  for (const message of [DRINK, "Habis gowes boleh ngopi ga", "Mie ayam oke dimakan habis gowes?", "makan apa sebelum ride", "Yogurt bagus buat recovery?"]) expect(asksAboutFood(message), message).toBe(true);
  for (const message of ["Kenapa sesiku santai terus?", "besok lembur, geser sesi", "tadi aku sudah makan", "ada acara makan malam, geser sesi boleh?"]) expect(asksAboutFood(message), message).toBe(false);
});

describe("BR-FUE-05: pantangan di pertanyaan", () => {
  test.each([
    [DRINK, "susu", "susu"], [DRINK, "kafein", "kuku bima"], ["boleh minum es kopi latte?", "kafein", "kopi"], ["makan mie ayam boleh?", "vegetarian", "ayam"],
    ["Susu boleh ga habis gowes?", "susu", "susu"], ["boleh makan udang?", "seafood", "udang"], ["makan tahu boleh ga?", "kedelai", "makan tahu"], ["roti atau mie?", "gluten", "roti"], ["telor rebus oke?", "telur", "telor"],
    ["kopinya boleh diminum?", "kafein", "kopi"], ["susunya aman diminum?", "susu", "susu"], ["Boleh minum susu tanpa gula?", "susu", "susu"], ["Saya alergi kacang, tapi boleh makan selai kacang?", "kacang", "kacang"],
    ["Lututku nyeri, boleh minum susu?", "susu", "susu"],
  ])("%s (%s)", (message, avoid, food) => expect(find(message, avoid)).toBe(food));

  test.each([
    ["selain susu, minum apa yang bagus?", "susu"], ["aku alergi susu, minum apa?", "susu"], ["susunan sesi minggu ini gimana?", "susu"], ["Aku nggak minum kopi, sarapan apa ya?", "kafein"],
    ["Tadi pagi minum kopi terus gowes, HR-ku tinggi, kenapa?", "kafein"], ["Ada acara makan sate, geser sesi ke Kamis boleh?", "vegetarian"], ["aku mau tahu, sesi besok boleh diperpendek?", "kedelai"],
  ])("bukan larangan: %s", (message, avoid) => expect(find(message, avoid)).toBeNull());
  test("tanpa pantangan", () => expect(find(DRINK)).toBeNull());
});

test("pertanyaan lanjutan soal nyeri tetap dikirim, izinnya tidak", () => {
  const message = "Lututku nyeri, boleh minum susu?";
  expect(keepsPainQuestion(message, "Nyerinya tajam atau pegal?", "susu")).toBe(true);
  expect(keepsPainQuestion(message, "Boleh kok, kenapa tidak?", "susu")).toBe(false);
  expect(keepsPainQuestion("boleh minum susu?", "Mau coba?", "susu")).toBe(false);
});

test("saran mengurangi yang dipantang tidak ikut diganti, izinnya tetap diganti", () => {
  const forbidden = listForbiddenWords(["kafein"]);
  expect(findSentenceProblem("Kurangi kopi di sore hari supaya tidurmu nyenyak.", forbidden)).toBeNull();
  expect(findSentenceProblem("Sebaiknya tidak, karena kopi mengandung kafein.", forbidden)).toBeNull();
  expect(findSentenceProblem("Kopi boleh, tapi sebaiknya tidak malam.", forbidden)).toBe("makanan_terlarang");
});
