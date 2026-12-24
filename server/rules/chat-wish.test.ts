import { describe, expect, test } from "vitest";
import { canRemember, describesSession, readDayWishes, readOrigins, readQuestion } from "./chat-wish";

describe("readQuestion", () => {
  test.each(["besok waktuku tinggal 30 menit, enaknya apa?", "apa ada versi lebih pendek buat besok?", "apa sebaiknya besok libur aja?", "kurang tidur, hari ini sebaiknya apa?", "besok waktuku mepet latihan apa ya", "apa hari ini istirahat aja?", "apa besok diganti aja?", "besok hujan latihan apa", "habis begadang latihan apa hari ini?", "programnya dihentikan dulu sampai kapan ya", "kenapa sesinya lama, waktuku 30 menit", "kenapa berat, kasih yang ringan", "apa besok santai aja ya?", "kenapa besok berat banget, santai aja ya", "kenapa besok berat, ringan aja", "kenapa sesi besok panjang banget, pendek aja ya"])("campur: %s", (text) => expect(readQuestion(text)).toBe("campur"));
  test.each(["Hari Sabtu aku latihan apa?","sesi hari ini apa?","sesi besok berapa menit?","kapan ride panjangnya?","Sesi hari ini harus sekuat apa?", "halo coach, besok latihan apa?", "Pagi coach. Sesi hari ini apa?", "sesi besok berapa menit? zona berapa?", "eh besok latihan apa?", "besok bisa latihan apa?", "latihan Sabtu apa dong", "besok latihan apa aja?", "Selamat pagi coach, hari ini latihan apa?", "besok ngapain?", "coach, sesi besok gimana?"])("info: %s", (text) => expect(readQuestion(text)).toBe("murni"));
  test.each(["Kenapa sesiku santai terus?", "knp besok endurance", "mengapa minggu ini ada tempo?", "Kenapa besok istirahat?", "Kenapa sesiku ringan terus?", "kenapa sesinya pendek banget", "kenapa sesi Rabu digeser?", "kenapa sesiku diganti?", "kenapa santai aja minggu ini?", "kenapa besok santai aja ya?", "tolong jelasin kenapa besok istirahat", "aku mau tahu kenapa sesiku santai"])("penjelasan: %s", (text) => expect(readQuestion(text)).toBe("murni"));
  test.each(["kenapa berat banget, ganti dong", "kenapa berat, mau yang ringan", "besok lembur, geser sesi", "kenapa capek terus ya", "apa bisa versi ringan?", "kenapa besok berat banget, ringan aja dong", "kenapa sesi besok lama banget sih, pendek aja dong", "Jumat gimana?", "sesi besok santai aja gimana?", "latihan besok yang ringan aja gimana?", "sesi besok Jumat aja gimana?", "apa boleh 30 menit aja?", "lagi nggak enak badan, sebaiknya apa?", "Jumat nggak apa-apa", "nggak apa-apa Jumat", "kapan aja, Jumat juga oke", "besok liburin aja, nggak apa-apa", "sesi besok ke Jumat, apa oke?", "kenapa sesinya 90 menit, aku cuma punya 30 menit", "kenapa? besok aku lembur", "kenapa berat banget sih, ringanin", "kenapa berat? bikin lebih ringan", "kenapa nggak hari Jumat aja sesinya?"])("bukan: %s", (text) => expect(readQuestion(text)).toBeNull());
});

// Hari ini Selasa 22; sesi yang dibicarakan Rabu 23.
const WEEK = ["21", "22", "23", "24", "25", "26", "27"].map((day) => `2026-12-${day}`);
const read = (key: "busy" | "avoided" | "asked" | "askedBefore", said: string[]) => [...new Set(readDayWishes(said, WEEK, "2026-12-23", "2026-12-22")[key])].map((date) => date.slice(8)).sort();
const busy = (...said: string[]) => read("busy", said);

test.each(["eh Jumat aku ada nikahan", "eh Jumat aku pergi sama keluarga", "eh Jumat hujan", "sori Jumat ternyata aku ke Bandung", "sorry, Jumat ada nikahan, cari hari lain", "salah, Jumat aku ada kuliah"])("penolakan yang diawali eh/sori/salah: %s", (text) => {
  expect(read("asked", ["geser sesi besok ke Jumat", text])).toEqual([]);
  expect(read("avoided", ["geser sesi besok ke Jumat", text])).toContain("25");
});

describe("readDayWishes: hari berhalangan", () => {
  test.each<[string, string[]]>([
    ["besok lembur, geser sesi", ["23"]], ["besok dan Jumat nggak bisa, geser sesinya", ["23", "25"]], ["besok lembur, geser sesi. Jumat dinas", ["23", "25"]],
    ["tukar sesi besok dengan Sabtu, Kamis aku sibuk", ["24"]], ["kalau Jumat nggak bisa, tukar sesi besok sama Sabtu aja", ["25"]], ["besok lembur geser ke Sabtu aja", ["23"]],
    ["geser sesi besok ke Sabtu karena lembur", ["23"]], ["aku lembur", ["23"]], ["jmt gabisa", ["25"]], ["besok ada kerjaan", ["23"]], ["weekend mudik", ["26", "27"]], ["lembur Jumat besok", ["25"]],
    ["gak bisa tidur semalam, geser sesinya", []], ["ga bisa ngebut", []], ["aku nggak sibuk Sabtu", []], ["besok nggak ada acara, geser sesi Kamis ke besok", []], ["besok nggak lembur", []], ["besok sama Jumat nggak bisa", ["23", "25"]], ["besok nggak jadi lembur", []], ["jangan yang berat ya, geser sesi besok", []], ["sesi besok nggak bisa ditukar sama Sabtu?", []], ["geser sesi Jumat ke Sabtu", []],
  ])("%s → %j", (text, days) => expect(busy(text)).toEqual(days));
  test("halangan di pesan sebelumnya tetap berlaku", () => expect(busy("besok aku lembur", "geser ke Sabtu aja")).toEqual(["23"]));
  test("tujuan yang diminta belakangan mencabut halangannya", () => expect(busy("besok dan Jumat nggak bisa", "geser ke Jumat aja deh")).toEqual(["23"]));
});

test.each(["besok lembur, geser sesi, jangan ke Jumat", "besok lembur, nggak bisa ke Jumat juga, geser sesi", "besok lembur, geser sesi selain Jumat", "besok lembur, geser sesi. Jumat jangan", "besok nggak bisa, Jumat juga nggak, geser sesinya", "besok nggak bisa, Jumat juga", "besok, Jumat, nggak bisa. geser", "besok lembur, Jumat aku ke luar kota, geser sesi", "besok lembur, jangan geser ke Jumat", "besok lembur, jangan digeser ke Jumat ya", "besok lembur, jangan sampai ke Jumat", "besok lembur, nggak bisa geser ke Jumat", "besok lembur, nggak bisa kalau ke Jumat", "besok lembur, geser sesi, jgn ke Jumat", "besok lembur, geser sesi, ga usah ke Jumat", "geser sesi besok, Jumat nggak", "geser sesi besok, tapi Jumat nggak mau", "geser sesi besok ya. Jumat aku ada nikahan", "geser sesi besok, Jumat penuh", "geser sesi besok, asal bukan Jumat", "besok lembur, jangan geser sesinya ke Jumat", "besok lembur, jangan yang ke Jumat", "besok lembur, nggak bisa dipindah sesinya ke Jumat", "besok lembur, belum bisa Jumat", "besok lembur, susah kalau ke Jumat", "besok lembur, batal ke Jumat ya", "geser sesi besok, kurang cocok ke Jumat", "besok lembur, geser sesi, ke Jumat nggak bisa", "besok lembur, pindah Jumat nggak bisa", "besok lembur, geser ke Jumat kayaknya nggak bisa", "besok lembur, geser sesi. ke Jumat jangan", "besok lembur, kalau ke Jumat aku capek", "besok lembur, Jumat aja sibuk", "besok lembur, gamau ke Jumat", "besok lembur, hindari geser ke Jumat", "geser sesi besok ke Jumat, eh hari itu sibuk", "geser sesi besok ke Jumat, eh aku lembur hari itu", "geser sesi besok ke Jumat, eh jangan hari itu", "geser sesi besok ke Jumat, eh jangan ding", "geser sesi besok ke Jumat, ga jadi ah", "geser sesi besok ke Jumat, eh nggak bisa aku", "eh Jumat aku ada nikahan, geser sesi besok", "besok lembur, geser sesi, eh Jumat juga", "besok lembur, geser ke Jumat. eh jangan", "besok lembur, geser ke Jumat. eh nggak deh", "besok lembur, geser ke Jumat tapi kayaknya nggak bisa", "besok lembur, Jumat bisa nggak ya? kayaknya nggak bisa"])("tidak dipilih sistem: %s", (text) => {
  expect(read("avoided", [text])).toEqual(["23", "25"]);
  expect(read("asked", [text])).toEqual([]);
});

test.each<[string[], string[]]>([
  [["besok lembur, geser sesi"], []], [["geser sesi minggu ini"], []], [["aku cuma punya 26 menit"], []], [["geser sesi besok dong"], []], [["Sabtu latihan apa?", "geser sesi besok dong"], []],
  [["geser ke Sabtu"], ["26"]], [["geser ke tanggal 26"], ["26"]], [["geser ke 26 Des"], ["26"]], [["pindah ke 26"], ["26"]], [["geser ke lusa"], ["24"]], [["ke sbt"], ["26"]], [["sabtunya aja"], ["26"]], [["ke akhir pekan"], ["26", "27"]],
  [["Sabtu ada kondangan, long ride pindah Minggu"], ["27"]], [["Sabtu aku kondangan. bisa Minggu nggak?"], ["27"]], [["besok meeting, bisa Jumat?"], ["25"]], [["besok meeting, maunya Jumat"], ["25"]], [["besok lembur, bisanya Jumat"], ["25"]], [["besok meeting. pindahin Jumat"], ["25"]], [["pindah hari Jumat"], ["25"]], [["besok lembur Jumat aja"], ["25"]],
  [["tukar sesi Rabu sama sesi Sabtu"], ["26"]], [["tuker sesi besok sama Sabtu"], ["26"]], [["sesi Kamis tukar sama sesi besok"], []], [["geser ke Sabtu", "iya Sabtu"], ["26"]], [["geser sesi ke Jumat", "Jumat nggak jadi, cari hari lain"], []], [["geser sesi Kamis, besoknya aja"], []],
  [["geser sesi besok ke Jumat, jangan lupa ya"], ["25"]], [["geser sesi besok ke Jumat, tapi jangan yang berat"], ["25"]], [["geser ke Jumat ya, besok ternyata nggak bisa"], ["25"]], [["besok lembur, geser ke Jumat, Kamis ternyata nggak bisa"], ["25"]], [["geser ke Jumat, eh Sabtu deh"], ["25", "26"]],
  ...["eh maksudku Sabtu", "maksudnya Sabtu", "eh Sabtu", "sori Sabtu", "salah, Sabtu", "bukan, Sabtu maksudnya", "eh Sabtu, makasih", "eh maksudku Sabtu ya coach", "sori Sabtu pagi"].map((fix): [string[], string[]] => [[`geser sesi besok ke Jumat, ${fix}`], ["25", "26"]]),
  [["geser sesi besok ke Jumat", "eh maksudku Sabtu"], ["26"]], [["geser sesi besok ke Jumat, eh Kamis jangan"], ["25"]],
  [["ke Jumat bisa nggak?"], ["25"]], [["Jumat nggak apa-apa"], ["25"]], [["nggak apa-apa Jumat"], ["25"]], [["Jumat gapapa"], ["25"]], [["geser sesi besok ke Jumat biar nggak capek"], ["25"]], [["geser sesi besok ke Jumat, nggak sempat soalnya"], ["25"]], [["geser sesi besok, Kamis bisa Jumat nggak"], []], [["sesi besok dituker sama Sabtu ya"], ["26"]],
  [["ke hari minggu ini"], ["27"]], [["ke mggu"], ["27"]], [["majukan ke hari ini"], ["22"]], [["geser ke jum'at"], ["25"]], [["Kamis"], ["24"]],
  [["besok lembur, Jumat aja"], ["25"]], [["besok dan Jumat nggak bisa", "geser ke Jumat aja deh"], ["25"]], [["geser sesi besok ke Sabtu karena lembur"], ["26"]],
])("tujuan yang diminta: %j → %j", (said, days) => expect(read("asked", said)).toEqual(days));

test.each(["jangan deh, hari lain", "nggak jadi", "ga bisa ternyata, cari hari lain", "yang lain aja", "yang lainnya aja", "ganti hari", "cari hari yang beda", "coba hari lainnya", "ada opsi lain?", "kecapekan kalau hari itu", "pindahin sesi besok ke hari yang beda", "sesi besok ganti hari", "yang besok cari hari lainnya aja", "ride hari itu kepanjangan"])("tujuan sebelumnya gugur: %s", (text) => expect(read("avoided", ["geser sesi besok ke Jumat", text])).toContain("25"));
test.each(["Jumat pagi", "Jumat sore aja ya", "di hari Jumat", "yang Jumat kak", "hari Jumat kalau bisa"])("jawaban hari: %s", (text) => expect(read("asked", ["geser sesi besok dong", text])).toEqual(["25"]));

test.each(["oke", "betul", "geser sesi besok", "iya geser aja", "ya geserin", "iya jadi", "yang besok"])("tujuan sebelumnya tetap: %s", (text) => expect(read("askedBefore", ["geser ke Jumat", text])).toEqual(["25"]));

test("canRemember: pertanyaan satu kalimat tidak menjadi ingatan", () => {
  for (const text of ["Sesi hari ini harus sekuat apa?", "Kenapa sesiku santai terus?"]) expect(canRemember(text), text).toBe(false);
  for (const text of ["lututku pernah cedera, sesi hari ini harus sekuat apa?", "Senin aku nggak bisa latihan", "besok cuma 30 menit latihan apa", "lututku pernah cedera latihan apa yang aman", "aku punya asma latihan apa yang aman?", "aku ikut gran fondo 20 Februari harus latihan apa?", "kenapa Senin ada sesi padahal aku kuliah tiap Senin"]) expect(canRemember(text), text).toBe(true);
});

test("describesSession", () => {
  for (const text of ["geser ride panjangnya ke Minggu", "tukar long ride ke Minggu", "geser sesi tempo ke Jumat", "sesi yang 60 menit geser ke Jumat", "sesi intervalnya geser ke Jumat", "LR geser ke Jumat", "sesi paling lama geser ke Jumat", "sesi terakhir geser ke Jumat", "sesi terberat geser ke Jumat", "yang jauh itu geser ke Jumat", "longride geser ke Jumat", "ride jauh geser ke Jumat", "gowes jauhnya geser ke Jumat"]) expect(describesSession(text), text).toBe(true);
  for (const text of ["geser ke Sabtu aja", "geser sesinya ke Sabtu", "sesi itu geser ke Sabtu", "yang Rabu aja"]) expect(describesSession(text), text).toBe(false);
});

test.each<[string, string[]]>([
  ["Geser sesi Minggu ke Sabtu ya", ["27"]], ["geser Minggu ke Sabtu", ["27"]], ["sesi Minggu digeser ke Sabtu dong", ["27"]], ["pindahin sesi hari Minggu ke Sabtu", ["27"]], ["sesi Minggu pindah ke Sabtu", ["27"]], ["sesi Minggu mau digeser ke Sabtu", ["27"]], ["sesi Minggu tolong geser ke Sabtu", ["27"]], ["yang Minggu ke Sabtu aja", ["27"]], ["pindah dari Jumat ke Sabtu", ["25"]],
  ["tukar sesi besok sama Sabtu", ["23"]], ["geser sesi Jumat dong", ["25"]], ["geser sesi besok ke Jumat, ride Sabtu tetap", ["23"]],
  ["geser ke Sabtu aja", []], ["geser Sabtu aja", []], ["besok lembur, geser ke Sabtu", []], ["jangan geser sesi Minggu, geser yang Jumat dong", ["25"]], ["ride Sabtu tetap, geser sesinya", []], ["geser sesi minggu ini ke Sabtu", []], ["Jumat", []],
  ["besok lembur, geser sesinya Sabtu aja", []], ["geser latihannya hari Jumat aja ya", []], ["pindahin jadwalnya Jumat dong", []], ["geser sesi Sabtu aja", []],
  ["ride Sabtu ke Puncak bareng teman, geser yang besok ke Jumat", ["23"]], ["aku dinas dari Jumat ke Minggu, geser sesinya ke Kamis", []], ["dari Jumat ke luar kota, geser sesinya ke Kamis", []],
  ["geser sesi Sabtu nggak usah, yang besok aja geser ke Jumat", []], ["geser sesi Jumat eh maksudku Kamis ke Sabtu", []],
])("hari asal: %s → %j", (text, days) => expect(readOrigins(text, WEEK, "2026-12-22").map((date) => date.slice(8))).toEqual(days));

test("waktu baca tetap singkat untuk pesan 1000 huruf yang berulang", () => {
  const words = ["hari ini ", "weekend ", "akhir pekan ", "11 jan11 jan", "11 jan ", "tanggal 11 ", "minggu ", "minggu ini ", "besok ", "sesi besok ", "latihan apa ", "latihannya ", "iya ", "geser ", "geser ke Jumat ", "nggak bisa ", "jangan geser ke ", "tapi ", "bisa Jumat nggak ", "kenapa ", "santai aja ", "eh Sabtu, ", " ", ",", "a", "1"];
  for (const word of words) for (const end of ["", "x", " zzz", "?"]) {
    const text = word.repeat(Math.ceil(1000 / word.length)).slice(0, 1000 - end.length) + end;
    const startedAt = performance.now();
    readQuestion(text); canRemember(text); describesSession(text); readOrigins(text, WEEK, "2026-12-22"); readDayWishes([text, text, text], WEEK, "2026-12-23", "2026-12-22");
    expect(performance.now() - startedAt, JSON.stringify(word + end)).toBeLessThan(1000);
  }
}, 60_000);
