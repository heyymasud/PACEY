import { expect, test } from "vitest";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { findInsightProblems, type InsightDraft } from "./insight-check";

const FACTS: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], rpe: "pas" },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }], similar: { daysAgo: 7, minutes: 52, km: 18, load: 40 },
};
const GOOD: InsightDraft = {
  label: "sebagian", assessment: "Waktunya penuh 60 menit, tetapi 25 menit di antaranya di atas zona santai.", good: "Kamu konsisten menempuh 21,3 km.",
  improve: "Turunkan gigi lebih awal sebelum tanjakan.", comparison: "Dibanding 7 hari lalu, kamu gowes 8 menit lebih lama.",
};
const problems = (changes: Partial<InsightDraft>, facts = FACTS) => findInsightProblems({ ...GOOD, ...changes }, facts);

test("draf yang benar lolos, juga menyebut waktu yang terpenuhi", () => {
  expect(problems({})).toEqual([]);
  expect(problems({ improve: "Di 25 menit terakhir, pelankan. Pakai Zona 2 sebagai patokan." })).toEqual([]);
});

test("label harus sama dengan mesin aturan, di kunci maupun di kalimat", () => {
  expect(problems({ label: "sesuai" })).toHaveLength(1);
  expect(problems({ label: null })).toHaveLength(1);
  expect(problems({ assessment: "Ride-mu sudah sesuai rencana." })).toHaveLength(1);
  expect(problems({ assessment: "Ride-mu belum sesuai rencana." })).toHaveLength(1);
  expect(problems({ assessment: "Ride-mu belum sepenuhnya sesuai rencana." })).toHaveLength(1);
  expect(problems({ label: null, comparison: null, assessment: "Ride-mu sesuai rencana." }, { ...FACTS, session: null })).toHaveLength(1);
});

test("kalimat AI tidak boleh berlawanan dengan mesin aturan", () => {
  const short: InsightFacts = { ...FACTS, session: { label: "belum_sesuai", kind: "endurance", hard: false, planMin: 60, riddenMin: 25, durationOk: false, zonePct: null, zoneOk: null, zoneTarget: 2 },
    flags: ["tanpa_hr"], ride: { minutes: 25, km: 9, load: null, zoneMin: null, rpe: null }, day: [{ isThis: true, part: "pagi", minutes: 25, gapMin: null, aboveZoneMin: null }], similar: null };
  const draft: InsightDraft = { label: "belum_sesuai", assessment: "Waktunya kurang 35 menit dari rencana.", good: "Kamu tetap berangkat.", improve: "Sisihkan waktu lebih awal.", comparison: null };
  expect(findInsightProblems(draft, short)).toEqual([]);
  expect(findInsightProblems({ ...draft, assessment: "Waktunya belum terpenuhi." }, short)).toEqual([]);
  for (const assessment of ["Gowesmu hari ini sudah sesuai target.", "Penilaianmu: sesuai.", "Rencana hari itu terpenuhi, waktunya terpenuhi.", "Detak jantungmu stabil di Zona 2 sepanjang ride.",
    "Kamu gowes 25 jam.", "Kamu gowes dua jam penuh.", "Jadwal besok diganti istirahat.", "Coach akan mengubah programmu.",
    "Rencana hari ini tuntas.", "Kamu menyelesaikan seluruh rencana hari ini.", "Durasinya penuh.", "Gowesmu cocok dengan rencana.", "Kerja jantungmu stabil sepanjang ride."]) expect(findInsightProblems({ ...draft, assessment }, short), assessment).toHaveLength(1);
  for (const assessment of ["Waktumu masih kurang dari rencana.", "Durasinya masih kurang dari rencana.", "Detak jantungmu terjaga santai sepanjang ride.", "Besok istirahat dulu saja, sesi Kamis dilewati."]) expect(problems({ assessment }), assessment).toHaveLength(1);
  // Saran yang wajar tidak boleh ikut tertolak.
  for (const improve of ["Di sesi berikutnya, pindah ke gigi ringan sebelum tanjakan.", "Di sesi santai berikutnya, coba pindahkan gigi lebih awal.", "Saat latihan berikutnya, ganti gigi lebih awal sebelum menanjak.",
    "Ubah ritme napasmu di sesi berikutnya.", "Pelankan di setengah perjalanan pertama.", "Pelankan supaya detak jantungmu tetap santai."]) expect(problems({ improve }), improve).toEqual([]);
  expect(findInsightProblems({ ...draft, improve: "Supaya waktunya terpenuhi, berangkat lebih pagi." }, short)).toEqual([]);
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
  expect(problems({ comparison: "Bebannya 45 kg, lebih dari 40 kg." })).toEqual([expect.stringContaining("satuan")]);
  expect(problems({}, { ...FACTS, similar: null }).length).toBeGreaterThan(0);
});

test("terlalu berat di sesi santai: saran harus lebih pelan; sesi berat boleh sebaliknya", () => {
  const improve = "Coba pakai gigi sedikit lebih tinggi di tanjakan.";
  expect(problems({ improve })).toHaveLength(1);
  expect(problems({ improve }, { ...FACTS, session: FACTS.session && { ...FACTS.session, hard: true } })).toEqual([]);
});

test("kalimat bawaan lolos pemeriksaan yang sama", () => {
  const label = FACTS.session?.label ?? null;
  expect(findInsightProblems({ ...templateInsight(FACTS), label }, FACTS)).toEqual([]);
});
