import { expect, test } from "vitest";
import { runInLanguage } from "../i18n";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { findInsightProblems, type InsightDraft } from "./insight-check";

const FACTS: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], recording: null, rpe: "pas" },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }], similar: { daysAgo: 7, minutes: 52, km: 18, load: 40 },
};
const GOOD: InsightDraft = {
  label: "sebagian", assessment: "Waktunya penuh 60 menit, tetapi 25 menit di antaranya di atas zona santai.", good: "Kamu konsisten menempuh 21,3 km.",
  improve: "Turunkan gigi lebih awal sebelum tanjakan.",
};
const list = (draft: InsightDraft, facts: InsightFacts) => Object.values(findInsightProblems(draft, facts)).flat();
const problems = (changes: Partial<InsightDraft>, facts = FACTS) => list({ ...GOOD, ...changes }, facts);

test("draf yang benar lolos, juga menyebut waktu yang terpenuhi", () => {
  expect(problems({})).toEqual([]);
  expect(problems({ improve: "Di 25 menit terakhir, pelankan. Pakai Zona 2 sebagai patokan." })).toEqual([]);
});

test("label harus sama dengan mesin aturan, di kunci maupun di kalimat", () => {
  expect(problems({ label: "sesuai" })).toHaveLength(3);
  expect(problems({ label: null })).toHaveLength(3);
  expect(problems({ assessment: "Ride-mu sudah sesuai rencana." })).toHaveLength(1);
  expect(problems({ assessment: "Ride-mu belum sesuai rencana." })).toHaveLength(1);
  expect(problems({ assessment: "Ride-mu belum sepenuhnya sesuai rencana." })).toHaveLength(1);
  expect(problems({ label: null, assessment: "Ride-mu sesuai rencana." }, { ...FACTS, session: null })).toHaveLength(1);
});

test("kalimat AI tidak boleh berlawanan dengan mesin aturan", () => {
  const short: InsightFacts = { ...FACTS, session: { label: "belum_sesuai", kind: "endurance", hard: false, planMin: 60, riddenMin: 25, durationOk: false, zonePct: null, zoneOk: null, zoneTarget: 2 },
    flags: ["tanpa_hr"], ride: { minutes: 25, km: 9, load: null, zoneMin: null, recording: null, rpe: null }, day: [{ isThis: true, part: "pagi", minutes: 25, gapMin: null, aboveZoneMin: null }], similar: null };
  const draft: InsightDraft = { label: "belum_sesuai", assessment: "Waktunya kurang 35 menit dari rencana.", good: "Kamu tetap berangkat.", improve: "Sisihkan waktu lebih awal." };
  expect(list(draft, short)).toEqual([]);
  expect(list({ ...draft, assessment: "Waktunya belum terpenuhi." }, short)).toEqual([]);
  for (const assessment of ["Gowesmu hari ini sudah sesuai target.", "Penilaianmu: sesuai.", "Rencana hari itu terpenuhi, waktunya terpenuhi.", "Detak jantungmu stabil di Zona 2 sepanjang ride.",
    "Kamu gowes 25 jam.", "Kamu gowes dua jam penuh.", "Jadwal besok diganti istirahat.", "Coach akan mengubah programmu.",
    "Rencana hari ini tuntas.", "Kamu menyelesaikan seluruh rencana hari ini.", "Durasinya penuh.", "Gowesmu cocok dengan rencana.", "Kerja jantungmu stabil sepanjang ride."]) expect(list({ ...draft, assessment }, short), assessment).toHaveLength(1);
  for (const assessment of ["Waktumu masih kurang dari rencana.", "Durasinya masih kurang dari rencana.", "Detak jantungmu terjaga santai sepanjang ride.", "Besok istirahat dulu saja, sesi Kamis dilewati."]) expect(problems({ assessment }), assessment).toHaveLength(1);
  // Saran yang wajar tidak boleh ikut tertolak.
  for (const improve of ["Di sesi berikutnya, pindah ke gigi ringan sebelum tanjakan.", "Di sesi santai berikutnya, coba pindahkan gigi lebih awal.", "Saat latihan berikutnya, ganti gigi lebih awal sebelum menanjak.",
    "Ubah ritme napasmu di sesi berikutnya.", "Pelankan di setengah perjalanan pertama.", "Pelankan supaya detak jantungmu tetap santai."]) expect(problems({ improve }), improve).toEqual([]);
  expect(list({ ...draft, improve: "Supaya waktunya terpenuhi, berangkat lebih pagi." }, short)).toEqual([]);
  expect(problems({ assessment: "Waktunya terpenuhi tetapi kurang santai di tanjakan." })).toEqual([]);
});

test("jeda antar ride boleh ditulis dalam jam", () => {
  const day: InsightFacts["day"] = [{ isThis: false, part: "pagi", minutes: 30, gapMin: null, aboveZoneMin: 0 }, { isThis: true, part: "sore", minutes: 30, gapMin: 570, aboveZoneMin: 25 }];
  expect(problems({ assessment: "Dua ride dengan jeda 9 jam 30 menit." }, { ...FACTS, day })).toEqual([]);
});

test("AC-INS-06: tepat satu perbaikan", () => {
  for (const improve of ["Pelankan. Selain itu, minum lebih sering.", "- Pelankan", "1. Pelankan", "Pelankan\nMinum", "Pelankan. Minum. Istirahat.", "Pelankan; atur napas"]) expect(problems({ improve }), improve).not.toEqual([]);
});

test("BR-FUE-03 & NFR-AIS-01: angka di luar fakta dan bahasan makanan ditolak", () => {
  expect(problems({ good: "Kamu membakar 60 gram karbo." })).not.toEqual([]);
  expect(problems({ improve: "Makan pisang sebelum berangkat." })).not.toEqual([]);
  expect(problems({ good: "Rata-rata HR kamu 142." })).toEqual([expect.stringContaining("142")]);
  expect(problems({ improve: "Coba tambah 3 menit di Zona 2." })).not.toEqual([]);
  expect(problems({ good: "Kamu gowes 60 kilometer." })).toEqual([expect.stringContaining("60 kilometer")]);
  expect(problems({ good: "Bebannya 60 kg." })).toEqual([expect.stringContaining("kg")]);
});

test("terlalu berat di sesi santai: saran harus lebih pelan; sesi berat boleh sebaliknya", () => {
  const improve = "Coba pakai gigi sedikit lebih tinggi di tanjakan.";
  expect(problems({ improve })).toHaveLength(1);
  expect(problems({ improve }, { ...FACTS, session: FACTS.session && { ...FACTS.session, hard: true } })).toEqual([]);
});

test("kalimat bawaan lolos pemeriksaan yang sama", () => {
  const session = FACTS.session as NonNullable<InsightFacts["session"]>;
  const variants: InsightFacts[] = [FACTS, { ...FACTS, session: null }, { ...FACTS, flags: ["lonjakan_ditoleransi"] },
    { ...FACTS, session: { ...session, label: "sesuai", zoneOk: true } }, { ...FACTS, session: { ...session, hard: true } }, { ...FACTS, session: { ...session, label: "sesuai", zoneOk: true, hard: true } }, { ...FACTS, session: null, ride: { ...FACTS.ride, rpe: "berat" } }, { ...FACTS, session: { ...session, durationOk: false, riddenMin: 25, zoneOk: null }, flags: ["tanpa_hr"] }];
  for (const facts of variants) expect(list({ ...templateInsight(facts), label: facts.session?.label ?? null }, facts), JSON.stringify(facts)).toEqual([]);
});

test("kalimat benar yang dulu salah ditolak sekarang lolos (jawaban model asli, 2026-12-25)", () => {
  const session = FACTS.session as NonNullable<InsightFacts["session"]>;
  const matched: InsightFacts = { ...FACTS, session: { ...session, label: "sesuai", zonePct: 84, zoneOk: true } };
  for (const assessment of ["Kamu gowes 60 menit dan waktunya terpenuhi dengan baik sesuai rencana.", "Kamu menjaga sebagian besar waktu di Zona 2."]) expect(problems({ label: "sesuai", assessment }, matched), assessment).toEqual([]);
  expect(problems({ label: "sesuai", assessment: "Ride ini belum sesuai rencana." }, matched)).toHaveLength(1);
  expect(problems({ assessment: "Hasilnya sebagian saja." })).toHaveLength(1);
  const hard: InsightFacts = { ...FACTS, session: { ...session, kind: "tempo", hard: true, zoneTarget: 3 } };
  expect(problems({ assessment: "Waktunya terpenuhi, tetapi waktunya kurang di zona target." }, hard)).toEqual([]);
  expect(problems({ assessment: "Blok berat di Zona 3 baru tercapai 5 menit." }, hard)).toEqual([]);
  const short: InsightFacts = { ...FACTS, session: { ...session, label: "belum_sesuai", planMin: 75, riddenMin: 41, durationOk: false } };
  expect(problems({ label: "belum_sesuai", assessment: "Waktunya kurang karena hanya tercapai 41 menit." }, short)).toEqual([]);
});

test("zona tidak dinilai: saran memasang sensor boleh, menilai detak jantung tidak", () => {
  const noHr: InsightFacts = { ...FACTS, session: null, flags: ["tanpa_hr"], ride: { ...FACTS.ride, zoneMin: null } };
  const improve = (text: string) => findInsightProblems({ ...GOOD, label: null, improve: text }, noHr).improve;
  for (const text of ["Pastikan sensor detak jantung menempel rapat sebelum berangkat.", "Coba pakai chest strap supaya detak jantungmu terbaca lebih akurat.", "Pastikan sensor detak jantung menempel rapat agar detak jantungmu terpantau."]) expect(improve(text), text).toEqual([]);
  for (const text of ["Pasang sensor detak jantung. Detak jantungmu terlalu tinggi.", "Tahan di Zona 2."]) expect(improve(text), text).toHaveLength(1);
});

test("pernyataan salah yang dulu lolos sekarang ditolak", () => {
  for (const assessment of ["Zona targetnya tercapai.", "Detak jantungmu di bawah zona target.", "Ride kemarin 60 menit."]) expect(problems({ assessment }), assessment).toHaveLength(1);
  expect(problems({ assessment: "Zona targetnya belum tercapai." })).toEqual([]);
});

test("hanya bagian yang salah yang ditandai", () => {
  expect(findInsightProblems({ ...GOOD, good: "Kamu gowes 99 menit." }, FACTS)).toMatchObject({ assessment: [], good: [expect.stringContaining("99"), expect.any(String)], improve: [] });
});

test("BR-INS-06: rekaman rusak boleh diceritakan, tidak dinilai dan tidak ditebak", () => {
  const session = FACTS.session as NonNullable<InsightFacts["session"]>;
  const ride = { ...FACTS.ride, zoneMin: [5, 30, 6, 0, 0], recording: { recordedMin: 41, missingMin: 19, isErratic: false } };
  const planned: InsightFacts = { ...FACTS, session: { ...session, label: "sesuai", zonePct: null, zoneOk: null }, flags: ["hr_rusak"], ride };
  const free: InsightFacts = { ...planned, session: null };
  // Ride singkat yang rusak di samping ride utama yang dinilai: zona harinya tetap boleh dinilai.
  expect(problems({ assessment: "58% waktumu di zona target." }, { ...FACTS, ride })).toEqual([]);
  for (const facts of [planned, free]) {
    const label = facts.session?.label ?? null;
    const check = (assessment: string) => list({ ...GOOD, label, assessment }, facts);
    for (const text of ["Dari 41 menit yang detaknya terekam, 30 menit ada di Zona 2.", "Detak jantungmu 30 menit di Zona 2. 19 menit tidak terbaca, jadi angkanya mungkin tidak akurat.", "Kamu gowes 60 menit.",
      "Of the 41 minutes with heart rate recorded, 30 minutes were in Zone 2.",
      "Selama ride ini, 30 dari 41 menit detak yang terekam ada di Zona 2.", "Detak jantungmu tidak terekam di seluruh ride, hanya 41 menit.", "Your heart rate wasn't recorded for the whole ride, only 41 minutes.", "Detak jantungmu hanya terekam sebagian, yaitu 41 menit.",
      "Your heart rate was only partially recorded, for 41 minutes.", "19 menit detaknya tidak terbaca, jadi angkanya mungkin kurang tepat.", "19 menit tidak terbaca, dan yang terekam paling lama di Zona 2.", "Heart rate is missing for 19 minutes, so the numbers might be slightly off."]) expect(check(text), text).toEqual([]);
    for (const text of ["Detak jantungmu terjaga santai.", "Detakmu ada di Zona 2 sepanjang ride.", "30 menit di zona target.", "Zona 2 tercapai.", "Di 19 menit yang tidak terbaca, detakmu mungkin juga di Zona 2.", "Detakmu 33 menit di Zona 2.",
      "Your heart rate was in Zone 2 throughout the ride.", "In the 19 missing minutes you were probably in Zone 2.",
      "Detakmu santai.", "Kamu terlalu lama di Zona 3.", "Detakmu di atas zona santai selama 6 menit.", "30 menit di Zona 2, pas dengan target.", "You spent too long in Zone 3.", "Your heart rate was too high.", "Great job keeping your heart rate in Zone 2.", "Sisanya kemungkinan juga di Zona 2.",
      "19 menit yang tidak terbaca itu juga di Zona 2.", "The remaining 19 minutes were probably in Zone 2 too.", "The 19 missing minutes were in Zone 2 as well.", "Selama 60 menit detakmu di Zona 2.", "Hampir seluruh waktumu di Zona 2.", "For all 60 minutes your heart rate was in Zone 2."]) expect(check(text), text).not.toEqual([]);
    for (const improve of ["Pastikan sensor detak jantung menempel rapat sepanjang gowes.", "Make sure the sensor fits snugly so your heart rate reads throughout the ride."]) expect(list({ ...GOOD, label, assessment: "Kamu gowes 60 menit.", improve }, facts), improve).toEqual([]);
    expect(list({ ...templateInsight(facts), label }, facts)).toEqual([]);
    expect(list({ ...runInLanguage("en", () => templateInsight(facts)), label }, facts)).toEqual([]);
  }
});
