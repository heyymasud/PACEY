import { expect, test } from "vitest";
import type { InsightFacts } from "../rules/insight";
import { buildInsightPrompt } from "./insight-prompt";

const FACTS: InsightFacts = {
  session: { label: "sebagian", kind: "endurance", hard: false, planMin: 60, riddenMin: 60, durationOk: true, zonePct: 58, zoneOk: false, zoneTarget: 2 },
  flags: [], ride: { minutes: 60, km: 21.3, load: 45, zoneMin: [5, 30, 20, 5, 0], rpe: "pas" },
  day: [{ isThis: true, part: "pagi", minutes: 60, gapMin: null, aboveZoneMin: 25 }], similar: { daysAgo: 7, minutes: 52, km: 18, load: 40 },
};

test("NFR-PRV-02: yang dikirim hanya fakta ride, jeda, dan rencana", () => {
  const day: InsightFacts["day"] = [{ isThis: false, part: "pagi", minutes: 30, gapMin: null, aboveZoneMin: 0 }, { isThis: true, part: "sore", minutes: 30, gapMin: 570, aboveZoneMin: 25 }];
  const prompt = buildInsightPrompt({ ...FACTS, day });
  expect(prompt).toContain('"jeda_dari_ride_sebelumnya":"9 jam 30 menit"');
  expect(Object.keys(JSON.parse(prompt))).toEqual(["label", "rencana", "hasil_hari_itu", "zona_dinilai", "catatan", "ride_ini", "ride_hari_itu", "ride_serupa"]);
  expect(prompt).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}:\d{2}/);
});

test("arah perbaikan dan selisih jarak dihitung mesin aturan; keterbatasan HR tidak dikirim", () => {
  const prompt = JSON.parse(buildInsightPrompt({ ...FACTS, flags: ["hr_rusak", "panas"] }));
  expect(prompt).toMatchObject({ catatan: ["panas"], hasil_hari_itu: { yang_perlu_diubah: expect.stringContaining("lebih pelan") }, ride_serupa: { selisih_km: 3.3 } });
  const hard = JSON.parse(buildInsightPrompt({ ...FACTS, session: FACTS.session && { ...FACTS.session, hard: true } }));
  expect(hard.hasil_hari_itu.yang_perlu_diubah).toContain("lebih kuat");
});
