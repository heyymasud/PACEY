import { expect, test } from "vitest";
import { type HrThresholds, readRecording } from "./hr-summary";
import { type RideTotals, type ShiftThresholds, summarizeRide } from "./pause-shift";
import ride from "./ride-nyata.fixture.json";

const HR: HrThresholds = { movingSpeedMinMs: 0.5, dropoutRatioMax: 0.1, jumpBpmPerS: 25, jumpCountMax: 5, maxSampleGapS: 10 };
const SHIFT: ShiftThresholds = { minRatio: 0.05, diffMaxRatio: 0.3, timeErrorMax: 0.05 };
const ZONES = [120, 140, 160, 180];
const SPEED = 5;

/** [dari, sampai) dalam menit di jam sebenarnya. */
type Part = [number, number];
const isIn = (parts: Part[], second: number) => parts.some(([from, to]) => second >= from * 60 && second < to * 60);

/** Titik ada selama salah satunya terekam atau `blank`; detaknya `bpm(menit)`. */
function makeStreams({ speed, beats, blank = [], bpm = () => 130 }: { speed: Part[]; beats: Part[]; blank?: Part[]; bpm?: (minute: number) => number }) {
  const end = Math.max(...[...speed, ...beats, ...blank].map(([, to]) => to)) * 60;
  const time = Array.from({ length: end }, (_, i) => i).filter((second) => isIn([...speed, ...beats, ...blank], second));
  return { time, heartrate: time.map((s) => (isIn(beats, s) ? bpm(Math.floor(s / 60)) : null)), velocity: time.map((s) => (isIn(speed, s) ? SPEED : null)) };
}
const totals = (recordedMin: number, riddenMin: number): RideTotals => ({ movingS: recordedMin * 60, distanceM: riddenMin * 60 * SPEED, avgSpeedMs: SPEED });
const read = (streams: ReturnType<typeof makeStreams>, sums: RideTotals, targetZone: number | null = 2) => summarizeRide(streams, sums, { limits: ZONES, targetZone }, HR, SHIFT);

/** Dikayuh 38 menit, jeda 2 jam, lalu 22 menit detak untuk 19 menit kecepatan. */
const ONE_PAUSE = { speed: [[0, 57]] as Part[], beats: [[0, 38], [158, 180]] as Part[] };

test("BR-INS-09: dijeda satu blok → waktu gerak dari kecepatan, semua detak dihitung sekali di jamnya", () => {
  const { quality, summary, chart, correctedMovingS } = read(makeStreams({ ...ONE_PAUSE, bpm: (minute) => (minute >= 170 ? 150 : 130) }), totals(79, 57));
  expect(correctedMovingS).toBe(57 * 60);
  expect(quality).toBe("ok");
  expect(summary.zoneS[2]).toBe(10 * 60);
  expect(Math.abs(summary.zoneS.reduce((a, b) => a + b, 0) - 60 * 60)).toBeLessThanOrEqual(1);
  expect(summary.movingS).toBe(summary.zoneS.reduce((a, b) => a + b, 0)); // rasio zona tidak bisa lewat 100%
  expect(summary.aboveTarget).toEqual([{ startS: 170 * 60, durationS: 10 * 60 }]);
  expect(chart.perMinute).toHaveLength(60);
  expect(chart.perMinute).not.toContain(null);
});

test("dijeda banyak potongan: rekaman nyata dengan puluhan jeda pendek", () => {
  const riddenS = 8136; // 8.241 detik berkecepatan, 105 di antaranya berhenti
  const sums = { movingS: ride.expected.movingS, distanceM: riddenS * SPEED, avgSpeedMs: SPEED };
  const { quality, summary, correctedMovingS } = summarizeRide(ride, sums, { limits: ride.zones, targetZone: null }, HR, SHIFT);
  expect(correctedMovingS).toBe(riddenS);
  expect(quality).toBe("ok");
  expect(Math.abs(summary.movingS / riddenS - 1)).toBeLessThan(0.05);
});

test("tidak dijeda, atau waktunya sudah cocok dengan jaraknya: tidak dikoreksi", () => {
  expect(read(makeStreams({ speed: [[0, 60]], beats: [[0, 60]] }), totals(60, 60))).toMatchObject({ correctedMovingS: null, quality: "ok", summary: { movingS: 3600 } });
  // Jeda yang datanya sejajar.
  expect(read(makeStreams({ speed: [[0, 30], [60, 90]], beats: [[0, 30], [60, 90]] }), totals(60, 60))).toMatchObject({ correctedMovingS: null, quality: "ok" });
  expect(read(makeStreams(ONE_PAUSE), totals(57, 57)).correctedMovingS).toBeNull();
  expect(read(makeStreams(ONE_PAUSE), { ...totals(79, 57), distanceM: null }).correctedMovingS).toBeNull();
});

test("detak yang benar-benar hilang tetap rusak", () => {
  // Jeda, lalu sensor mati 20 menit; GPS-nya utuh.
  expect(read(makeStreams({ speed: [[0, 30], [60, 90]], beats: [[0, 30], [80, 90]] }), totals(60, 60))).toMatchObject({ correctedMovingS: null, quality: "rusak" });
  // GPS dan detak sama-sama hilang, tetapi lamanya jauh berbeda.
  expect(read(makeStreams({ speed: [[0, 30], [60, 80]], beats: [[0, 10], [60, 90]] }), totals(60, 50))).toMatchObject({ correctedMovingS: null, quality: "rusak" });
  // Jamnya bergeser dan detaknya juga hilang 10 menit: waktunya dikoreksi, yang hilang tetap disebut.
  const both = read(makeStreams({ speed: [[0, 90]], beats: [[0, 50], [170, 200]] }), totals(120, 90));
  expect(both).toMatchObject({ correctedMovingS: 90 * 60, quality: "rusak" });
  expect(readRecording(both.summary, HR.dropoutRatioMax)).toEqual({ recordedMin: 80, missingMin: 10, isErratic: false });
});

test("dijeda tanpa detak: titik kosong setelah kecepatan terakhir bukan waktu gerak; GPS yang putus di tengah tetap dihitung", () => {
  const paused = read(makeStreams({ speed: [[0, 57]], beats: [], blank: [[158, 180]] }), totals(79, 57));
  expect(paused).toMatchObject({ correctedMovingS: 57 * 60, quality: "tidak_ada", summary: { movingS: 57 * 60 } });
  expect(paused.chart.perMinute).toHaveLength(57);
  const tunnel = read(makeStreams({ speed: [[0, 20], [40, 50], [70, 80]], beats: [], blank: [[20, 40]] }), totals(60, 40));
  expect(tunnel).toMatchObject({ correctedMovingS: null, summary: { movingS: 60 * 60 } });
});
