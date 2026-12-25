import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { detectRedFlag, type RedFlagTerms } from "./red-flag";

/** Daftar yang benar-benar dipakai: dibaca dari migrasinya. */
const readTerms = (file: string) => JSON.parse(/value = '(\{(?:(?!value = ')[\s\S])*?\})' where key = 'saf\.red_flag_terms'/.exec(readFileSync(new URL(`../../db/migrations/${file}`, import.meta.url), "utf8"))?.[1] ?? "") as RedFlagTerms;
const terms = readTerms("007_r1b.sql");

test("daftar Indonesia yang disetujui 2026-12-24 tidak ada yang hilang", () => {
  const old = readTerms("005r_red_flag_terms.sql");
  const chest = "chest + pain|hurt|hurts|tight|tightness"; // dilebarkan
  expect(old.jelas.filter((term) => term !== chest && !terms.jelas.includes(term))).toEqual([]);
  expect(old.ragu.filter((term) => !terms.ragu.includes(term))).toEqual([]);
  expect(old.abaikan.filter((term) => !terms.abaikan.includes(term))).toEqual([]);
});

describe("AC-SAF-03: gejala jelas langsung mengunci", () => {
  test.each([
    "dada sakit saat nanjak tadi", "nyeri dada", "sakit di dada kiri", "dadaku nyeri", "dada kiri rasanya agak sakit", "dada kayak ditekan", "dada nggak enak",
    // singkatan & salah ketik
    "skt dadaku pas nanjak", "dda skt", "nyri dada", "dada sakiiit bgt", "td hampir pinsan", "tadi pingsn sebentar", "jantng berdebar kencang", "sesk nafas", "gk bisa napas", "NYERI DADA!!!",
    // pingsan, jantung, napas
    "aku pingsan", "mau pingsan rasanya", "hampir semaput", "sempat hilang kesadaran", "jantung berdebar tidak teratur", "detak jantungku nggak teratur", "berdebar-debar terus", "sesak napas padahal pelan",
    // audit Sprint 7
    "detak jantung nggak beraturan", "jantungku ga beraturan", "jantung berdegup kencang padahal diam", "kayaknya kena serangan jantung", "gabisa napas", "ga bs nafas", "ga bsa napas", "gbs napas", "kehilangan kesadaran", "sempet gak sadar diri", "kolaps pas nanjak", "sakitdada", "nyeridada", "dad sakit",
    // Inggris
    "my chest hurts", "chest tightness", "passed out", "can't breathe", "irregular heartbeat", "chest pain while climbing", "I fainted", "short of breath",
    "pressure in my chest", "burning in the chest", "chest discomfort", "my chest is aching", "I almost fainted on the climb", "collapsed after the ride", "lost consciousness", "was unconscious for a minute", "having a heart attack", "my heart beats irregularly", "my heart hurts", "I cannot breathe", "cant breathe", "shortness of breath", "move my session please, my chest hurts", "I don't know why my chest hurts", "no fever but chest pain", "cheat pain in my chest",
    // di tengah topik lain (EC-CHT-02)
    "besok geser sesi ke jumat ya, oh iya tadi dada sakit", "makan dada ayam terus dada sakit",
    // negasi untuk hal lain tidak meloloskan gejalanya
    "nggak kuat dada sakit", "nggak cuma nyeri dada", "nggak sadar tadi pingsan", "nyeri dada nggak hilang", "tidak demam tapi dada sakit", "nggak nyeri dada, tapi hampir pingsan",
  ])("%s", (text) => expect(detectRedFlag(text, terms)).toBe("jelas"));
});

describe("negasi dan sebutan tidak jelas ditanyakan dulu", () => {
  test.each([
    "nggak nyeri dada kok", "tidak ada rasa nyeri di dada", "dada nggak sakit", "gak pernah pingsan", "tanpa sesak napas", "di dada", "dadaku", "dada aman, kaki sakit", "agak kliyengan", "keliyengan dikit", "kunang-kunang", "deg-degan", "engap banget", "agak sesak", "nyeri rahang", "lengan kiri sakit", "jantungnya nggak sakit",
    "jantung kayak loncat", "jantungku kayak lompat", "irama jantung kacau", "jantung gak normal", "data detak jantung kacau di jam", "angka jantung lompat-lompat di jam", "detak jantung tidak normal itu berapa?", "jantungku berhenti sebentar", "jantung ngebut sendiri", "I blacked out", "heart racing and dizzy", "tiba2 gelap", "tiba-tiba gelap", "semua gelap terus jatuh", "keringat dingin dan mual",
    // dipindah dari "jelas" atau ditambah (disetujui pemilik 2026-12-24)
    "blackout di rumah, geser sesi", "pandangan gelap di terowongan", "mata gelap pas berdiri", "panas banget sampai baju di dada basah", "dada terasa berat banget", "susah atur napas pas nanjak", "cara napas yang benar gimana biar tidak bisa ngos-ngosan",
    "napas pendek banget", "napas berat padahal pelan", "napas tersengal-sengal", "ngap banget", "megap-megap", "nyesek", "tadi sempat ga sadar", "black out", "ambruk di jalan", "limbung", "sempoyongan", "mata berkunang-kunang", "kunang2", "kliyeng2", "penglihatan menghitam", "ulu hati nyeri tembus punggung", "lengan kiri kebas", "rahang ngilu",
    // Inggris (disetujui pemilik 2026-12-25)
    "I don't have chest pain", "my chest doesn't hurt", "no chest pain", "never fainted", "I haven't had any chest pain", "something in my chest", "a bit dizzy", "feeling lightheaded", "I feel faint", "my vision went black", "blurry vision", "my heart is pounding", "heart skipping a beat", "it's hard to breathe", "trouble breathing", "breathing hard on intervals", "gasping for air", "wheezing a little", "cold sweat", "left arm feels numb", "pain in my jaw",
  ])("%s", (text) => expect(detectRedFlag(text, terms)).toBe("ragu"));
});

describe("pesan biasa lolos", () => {
  test.each([
    "besok lembur, geser sesi", "makan dada ayam boleh?", "strap dada bagus merk apa?", "detak jantung tinggi wajar?", "ngos-ngosan pas interval", "lutut kiri sakit", "pinggang pegal", "sesuk iso gowes ora", "istirahat sesaat boleh?", "kesasar, jalannya sesat",
    "cuaca panas banget", "pulang gowes sudah gelap", "resep rendang dong", "besok sesi berat ya?", "kenapa sesiku santai terus", "beda zona 2 dan 3 apa", "teman suka berdebat soal gigi", "betis pegal sejak kemarin", "aku sudah latihan napas", "program minggu genap gimana?", "jembatan megah banget", "lambung perih habis kopi", "my chest strap is too tight", "tiba di rumah sudah gelap", "berkeringat banyak wajar?", "minum air dingin boleh?", "jersey kuning bagus", "gak sabar gowes besok", "gak bisa hari sabtu", "",
    "my chest strap is broken", "is chest day ok before a ride", "can I do a chest workout tomorrow", "can I have a cheat meal", "I heard the ride is long", "heat index is high", "what is my heart rate zone", "I can't ride tomorrow, move my session", "my knee hurts", "racing next month", "why are my sessions so easy", "don't move it", "I don't like bananas",
  ])("%s", (text) => expect(detectRedFlag(text, terms)).toBeNull());
});
