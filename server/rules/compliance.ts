// Label kepatuhan satu sesi dari semua ride di harinya (arsitektur § 3.3b, BR-INS-01…06, BR-PRG-15). Fungsi murni; ambang T3 dari pemanggil.
import type { HrQuality, HrSummary, Segment } from "./hr-summary";

export const RULES_VERSION = "1";
export const RPE_VALUES = ["ringan", "pas", "berat", "sangat_berat"] as const;
export type Rpe = (typeof RPE_VALUES)[number];
export type Label = "sesuai" | "sebagian" | "belum_sesuai";
export type Flag = "hr_rusak" | "tanpa_hr" | "tanpa_zona" | "mtb_pergelangan" | "panas" | "lonjakan_ditoleransi" | "beban_lebih";

export type PlanFacts = { durationMin: number; category: "santai" | "berat"; zoneTarget: number; blocks: { minutes: number }[]; load: number };
export type RideFacts = {
  /** Waktu bergerak dari intervals.icu, sudah dikoreksi bila kelebihan (BR-INS-01, BR-INS-09). */
  movingS: number;
  /** null = ride tersimpan sebelum HR-nya sempat diringkas. */
  hrQuality: HrQuality | null;
  hr: HrSummary | null;
  /** MTB/gravel dengan sensor pergelangan (BR-INS-05). */
  offroadWrist: boolean;
  rpe: Rpe | null;
  heatIndexC: number | null;
  load: number | null;
};
export type ComplianceThresholds = {
  durationOkRatio: number;
  zoneOkRatio: number;
  spikeMaxS: number;
  spikeTotalMaxRatio: number;
  heatRelaxC: number;
  /** Bagian waktu bergerak yang boleh tidak punya HR tepercaya; sama dengan ambang "rusak" satu ride. */
  untrustedMaxRatio: number;
  overloadRatio: number;
};
export type Assessment = { label: Label; durationRatio: number; zoneRatio: number | null; flags: Flag[] };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
/** Tiga desimal, sama dengan yang disimpan: angka yang tampil dan yang diputuskan tidak berselisih di batas. */
const ratio = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 1000 : 0);
const isHot = ({ heatIndexC }: RideFacts, t: ComplianceThresholds) => heatIndexC !== null && heatIndexC >= t.heatRelaxC;
const isEasyFeel = (rpe: Rpe | null) => rpe === "ringan" || rpe === "pas";

/** Penanda keterbatasan data satu ride (FR-INS-07). */
export function rideLimits({ hrQuality, offroadWrist }: Pick<RideFacts, "hrQuality" | "offroadWrist">): Flag[] {
  return [offroadWrist && "mtb_pergelangan", hrQuality === "rusak" && "hr_rusak", hrQuality === "tidak_ada" && "tanpa_hr"].filter((flag): flag is Flag => flag !== false);
}

/** Rasa ride terberat hari itu yang menentukan. */
function dayRpe(rides: RideFacts[]): Rpe | null {
  return RPE_VALUES.findLast((value) => rides.some(({ rpe }) => rpe === value)) ?? null;
}

const labelOf = (durationOk: boolean, otherOk: boolean): Label => (durationOk && otherOk ? "sesuai" : durationOk || otherOk ? "sebagian" : "belum_sesuai");

/** BR-INS-03: semua lonjakan pendek ditoleransi, atau tidak sama sekali. */
function toleratedSpikeS(segments: Segment[], movingS: number, t: ComplianceThresholds): number {
  const total = sum(segments.filter(({ durationS }) => durationS < t.spikeMaxS).map(({ durationS }) => durationS));
  return total <= t.spikeTotalMaxRatio * movingS ? total : 0;
}

type Scored = { ride: RideFacts; hr: HrSummary };

function scoreEasy(rides: Scored[], zoneTarget: number, t: ComplianceThresholds): { zoneRatio: number; toleratedS: number } {
  const movingS = sum(rides.map(({ hr }) => hr.movingS));
  // BR-INS-04: ride panas yang terasa ringan/pas tidak punya pelanggaran.
  const isRelaxed = ({ ride }: Scored) => isHot(ride, t) && isEasyFeel(ride.rpe);
  const inZoneS = sum(rides.map((scored) => sum(isRelaxed(scored) ? scored.hr.zoneS : scored.hr.zoneS.slice(0, zoneTarget))));
  const toleratedS = toleratedSpikeS(rides.filter((scored) => !isRelaxed(scored)).flatMap(({ hr }) => hr.aboveTarget), movingS, t);
  return { zoneRatio: ratio(inZoneS + toleratedS, movingS), toleratedS };
}

/** Jendela blok inti dicari serakah: tiap blok mengambil jendela waktu bergerak dengan detik-di-zona terbanyak yang belum dipakai. */
function scoreHard(rides: Scored[], blocks: PlanFacts["blocks"]): number {
  const total = sum(rides.map(({ hr }) => hr.movingS));
  const hits = new Array<number>(total).fill(0);
  let offset = 0;
  for (const { hr } of rides) {
    for (const { startS, durationS } of hr.inTarget) hits.fill(1, offset + startS, offset + startS + durationS);
    offset += hr.movingS;
  }
  const before = [0];
  for (const hit of hits) before.push((before.at(-1) ?? 0) + hit);
  const used: { from: number; to: number }[] = [];
  let hitS = 0;
  for (const { minutes } of blocks) {
    const length = minutes * 60;
    let best: { from: number; score: number } | null = null;
    for (let from = 0; from + length <= total; from++) {
      const clash = used.find((window) => from < window.to && from + length > window.from);
      if (clash) {
        from = clash.to - 1;
        continue;
      }
      const score = (before[from + length] ?? 0) - (before[from] ?? 0);
      if (!best || score > best.score) best = { from, score };
    }
    if (!best) continue; // ride lebih pendek dari bloknya: blok ini tidak dijalani
    used.push({ from: best.from, to: best.from + length });
    hitS += best.score;
  }
  return ratio(hitS, sum(blocks.map(({ minutes }) => minutes * 60)));
}

/** `rides` = semua ride sepeda di tanggal sesi, urut waktu, minimal satu. */
export function assessSession(plan: PlanFacts, rides: RideFacts[], t: ComplianceThresholds): Assessment {
  const riddenS = sum(rides.map(({ movingS }) => movingS));
  const durationRatio = ratio(riddenS, plan.durationMin * 60);
  const durationOk = durationRatio >= t.durationOkRatio;
  // Beban dihitung dari detak jantung, jadi rekaman rusak membuatnya terlalu rendah: pakai durasi.
  const load = rides.some((ride) => ride.load === null || ride.hrQuality === "rusak") ? null : sum(rides.map((ride) => ride.load ?? 0));
  const overload = load !== null && plan.load > 0 ? load / plan.load : durationRatio;
  const flags = new Set(rides.flatMap(rideLimits));
  if (plan.category === "santai" && rides.some((ride) => isHot(ride, t))) flags.add("panas");
  if (overload >= t.overloadRatio) flags.add("beban_lebih"); // EC-INS-01: mengingatkan, tidak menurunkan label
  const result = (label: Label, zoneRatio: number | null): Assessment => ({ label, durationRatio, zoneRatio, flags: [...flags] });
  const isMostly = (match: (ride: RideFacts) => boolean) => sum(rides.filter(match).map(({ movingS }) => movingS)) > t.untrustedMaxRatio * riddenS;

  if (isMostly(({ offroadWrist }) => offroadWrist)) {
    const rpe = dayRpe(rides);
    return result(labelOf(durationOk, rpe !== null && isEasyFeel(rpe) === (plan.category === "santai")), null);
  }
  const byDuration = () => result(durationOk ? "sesuai" : "belum_sesuai", null); // BR-INS-06
  const scored = rides.flatMap((ride) => (ride.hrQuality === "ok" && ride.hr && !ride.offroadWrist ? [{ ride, hr: ride.hr }] : []));
  if (scored.length === 0 || isMostly((ride) => !scored.some((s) => s.ride === ride))) return byDuration();
  if (scored.some(({ hr }) => hr.zoneS.length < plan.zoneTarget)) {
    flags.add("tanpa_zona");
    return byDuration();
  }
  const easy = plan.category === "santai" ? scoreEasy(scored, plan.zoneTarget, t) : null;
  if (easy && easy.toleratedS > 0) flags.add("lonjakan_ditoleransi");
  const zoneRatio = easy ? easy.zoneRatio : scoreHard(scored, plan.blocks);
  return result(labelOf(durationOk, zoneRatio >= t.zoneOkRatio), zoneRatio);
}
