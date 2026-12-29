import { expect, test } from "vitest";
import type { InsightFacts } from "../rules/insight";
import { buildInsightPrompt } from "./insight-prompt";

const FACTS: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], recording: null, rpe: "pas" },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }],
};

const TEXT = { assessment: "Kelewat berat.", good: "Waktunya dapat.", improve: "Pelankan." };
const build = (facts: InsightFacts, extra: Parameters<typeof buildInsightPrompt>[2] = { cause: null, bike: null }) => buildInsightPrompt(facts, TEXT, extra);

test("NFR-PRV-02: yang dikirim hanya fakta ride, jeda, dan rencana", () => {
  const day: InsightFacts["day"] = [{ isThis: false, part: "pagi", minutes: 30, gapMin: null, aboveZoneMin: 0 }, { isThis: true, part: "sore", minutes: 30, gapMin: 570, aboveZoneMin: 25 }];
  const prompt = build({ ...FACTS, day });
  expect(prompt).toContain('"jeda_dari_ride_sebelumnya":"9 jam 30 menit"');
  expect(Object.keys(JSON.parse(prompt))).toEqual(["label", "kesimpulan", "rencana", "hasil_hari_itu", "zona_dinilai", "catatan", "ride_ini", "ride_hari_itu"]);
  expect(prompt).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}:\d{2}/);
});

test("ulasan yang tampil, sebab, dan sepeda ikut dikirim; nama sepeda dan keterbatasan HR tidak", () => {
  const prompt = build({ ...FACTS, flags: ["hr_rusak", "panas"] }, { cause: "tanjakan", bike: { kind: "mtb", weightKg: 14.5, name: "Si Merah" } as never });
  expect(JSON.parse(prompt)).toMatchObject({ catatan: ["panas"], kesimpulan: { hasil: TEXT.assessment, yang_bagus: TEXT.good, saran: TEXT.improve }, ride_ini: { sebab_berat: "tanjakan", sepeda: { jenis: "mtb", bobot_kg: 14.5 } } });
  expect(prompt).not.toContain("Merah");
});

test("BR-INS-06: rekaman rusak dikirim sebagai menit terekam dan tidak terbaca, tanpa penilaian zona", () => {
  const ride = { ...FACTS.ride, zoneMin: [5, 30, 6, 0, 0], recording: { recordedMin: 41, missingMin: 19, isErratic: false } };
  for (const session of [null, FACTS.session && { ...FACTS.session, zonePct: null, zoneOk: null }]) {
    expect(JSON.parse(build({ ...FACTS, session, flags: ["hr_rusak"], ride }))).toMatchObject({
      zona_dinilai: false, rekaman_detak: { menit_terekam: 41, menit_tidak_terbaca: 19, melonjak_tidak_wajar: false }, ride_ini: { menit_per_zona: { zona_2: 30 } },
    });
  }
});
