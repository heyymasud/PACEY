import { expect, test } from "vitest";
import { type HrThresholds, readRecording, summarizeHr } from "./hr-summary";
import ride from "./ride-nyata.fixture.json";

const T: HrThresholds = { movingSpeedMinMs: 0.5, dropoutRatioMax: 0.1, jumpBpmPerS: 25, jumpCountMax: 5, maxSampleGapS: 10 };
const ZONES = [120, 140, 160, 180];

function fakeRide(bpm: (number | null)[], options: { step?: number; speed?: number[] } = {}) {
  const step = options.step ?? 1;
  return { time: bpm.map((_, i) => i * step), heartrate: bpm, velocity: options.speed ?? bpm.map(() => 5) };
}
const fill = (n: number, value: number | null) => Array.from({ length: n }, () => value);

test("detik per zona: batas atas inklusif, di atas HR maks masuk zona tertinggi", () => {
  const { quality, summary } = summarizeHr(fakeRide([120, 121, 140, 141, 160, 180, 199]), ZONES, null, T);
  expect(quality).toBe("ok");
  expect(summary).toEqual({ movingS: 7, zoneS: [1, 2, 2, 2], aboveTarget: [], inTarget: [] });
});

test("grafik: rata-rata per menit bergerak; berhenti tidak dihitung, menit tanpa detak = null", () => {
  const bpm = [...fill(30, 120), ...fill(30, 140), ...fill(30, 90), ...fill(60, null), ...fill(20, 150)];
  const speed = bpm.map((_, i) => (i >= 60 && i < 90 ? 0 : 5));
  expect(summarizeHr(fakeRide(bpm, { speed }), ZONES, null, T).chart).toEqual({ perMinute: [130, null, 150], limits: ZONES, avgBpm: 135, maxBpm: 150 });
});

test("BR-INS-01: detik berhenti tidak dihitung", () => {
  const { summary } = summarizeHr(fakeRide(fill(10, 130), { speed: [5, 5, 5, 0, 0, 0.4, 0.5, 5, 5, 5] }), ZONES, null, T);
  expect(summary.movingS).toBe(7);
  expect(summary.zoneS).toEqual([0, 7, 0, 0]);
});

test("rekaman tiap 2 detik dibobot; jeda > 10 detik dianggap berhenti", () => {
  expect(summarizeHr(fakeRide(fill(5, 130), { step: 2 }), ZONES, null, T).summary.movingS).toBe(9);
  const paused = { time: [0, 1, 2, 600, 601], heartrate: fill(5, 130), velocity: fill(5, 5) };
  expect(summarizeHr(paused, ZONES, null, T).summary.movingS).toBe(5);
  expect(summarizeHr(paused, ZONES, 1, T).summary.aboveTarget).toEqual([{ startS: 0, durationS: 3 }, { startS: 600, durationS: 2 }]);
});

test("segmen di atas zona target terputus oleh HR turun atau berhenti", () => {
  const bpm = [130, 150, 151, 152, 130, 150, 150, 150];
  const { summary } = summarizeHr(fakeRide(bpm, { speed: [5, 5, 5, 5, 5, 5, 0, 5] }), ZONES, 2, T);
  expect(summary.aboveTarget).toEqual([{ startS: 1, durationS: 3 }, { startS: 5, durationS: 1 }, { startS: 7, durationS: 1 }]);
});

test("detik di zona target ke atas memakai sumbu waktu bergerak: berhenti tidak memutus blok", () => {
  const { summary } = summarizeHr(fakeRide([130, 150, 150, 150, 170, 130], { speed: [5, 5, 0, 5, 5, 5] }), ZONES, 3, T);
  expect(summary.inTarget).toEqual([{ startS: 1, durationS: 3 }]);
});

test("EC-DAT-03: tanpa HR → tidak_ada, waktu bergerak tetap ada", () => {
  for (const heartrate of [[], fill(20, null), fill(20, 0)]) {
    const result = summarizeHr({ time: fill(20, 0).map((_, i) => i), heartrate, velocity: fill(20, 5) }, ZONES, 2, T);
    expect(result.quality).toBe("tidak_ada");
    expect(result.summary.movingS).toBe(20);
  }
  expect(summarizeHr({ time: [], heartrate: [], velocity: [] }, ZONES, null, T).quality).toBe("tidak_ada");
});

test("rusak bila > 10% detik bergerak tanpa HR; tepat 10% masih ok", () => {
  expect(summarizeHr(fakeRide([...fill(90, 130), ...fill(10, null)]), ZONES, null, T).quality).toBe("ok");
  expect(summarizeHr(fakeRide([...fill(89, 130), ...fill(11, null)]), ZONES, null, T).quality).toBe("rusak");
});

test("rusak bila lompatan > 25 bpm/detik lebih dari 5 kali; tepat 5 masih ok", () => {
  const jumps = (n: number) => Array.from({ length: n + 1 }, (_, i) => (i % 2 ? 160 : 130));
  expect(summarizeHr(fakeRide(jumps(5)), ZONES, null, T).quality).toBe("ok");
  expect(summarizeHr(fakeRide(jumps(6)), ZONES, null, T).quality).toBe("rusak");
  expect(summarizeHr(fakeRide(jumps(6), { step: 2 }), ZONES, null, T).quality).toBe("ok"); // 30 bpm per 2 detik = 15/detik
});

test("tanpa stream kecepatan dianggap selalu bergerak; tanpa batas zona → zoneS kosong", () => {
  const { summary } = summarizeHr({ time: [0, 1, 2], heartrate: [100, 100, 100], velocity: [] }, [], 2, T);
  expect(summary).toEqual({ movingS: 3, zoneS: [], aboveTarget: [], inTarget: [] });
});

test("titik tanpa kecepatan (GPS hilang) dihitung bergerak; kecepatan 0 tidak", () => {
  const streams = { time: [0, 1, 2, 3], heartrate: fill(4, 130), velocity: [5, null, null, 0] };
  expect(summarizeHr(streams, ZONES, null, T).summary.movingS).toBe(3);
});

// Ride jam Huawei pemilik (tanpa GPS, tanggal, dan identitas): 39% titik tanpa kecepatan, HR putus ±30% waktu.
test("fixture ride nyata: waktu bergerak & detik per zona dalam 2% dari hitungan intervals.icu", () => {
  const { quality, summary } = summarizeHr(ride, ride.zones, null, T);
  expect(quality).toBe("rusak");
  expect(Math.abs(summary.movingS / ride.expected.movingS - 1)).toBeLessThan(0.02);
  ride.expected.zoneS.forEach((seconds, i) => expect(Math.abs((summary.zoneS[i] ?? 0) - seconds)).toBeLessThanOrEqual(0.02 * seconds));
});

test("FR-DAT-06: HR maksimum = yang bertahan di dua titik berurutan; satu titik yang melonjak sendirian diabaikan", () => {
  expect(summarizeHr(fakeRide([150, 185, 186, 160, 205, 150]), ZONES, null, T).maxBpm).toBe(185);
  expect(summarizeHr(fakeRide([0, 0, 0]), ZONES, null, T).maxBpm).toBeNull();
});

test("BR-INS-06: rekaman rusak menyebut menit yang hilang; lonjakan dibedakan dari detak yang hilang", () => {
  const read = (bpm: (number | null)[], zones = ZONES) => {
    const { quality, summary } = summarizeHr(fakeRide(bpm), zones, null, T);
    expect(quality).toBe("rusak");
    return readRecording(summary, T.dropoutRatioMax);
  };
  const hole = [...fill(600, 130), ...fill(300, null), ...fill(600, 130)];
  expect(read(hole)).toEqual({ recordedMin: 20, missingMin: 5, isErratic: false });
  expect(read(hole, [])).toEqual({ recordedMin: 0, missingMin: null, isErratic: false }); // sebabnya tidak diketahui: jangan disebut lonjakan
  expect(read([...fill(20, 130), ...fill(5, null)]).missingMin).toBe(1);
  expect(read(Array.from({ length: 120 }, (_, i) => (i % 2 ? 160 : 130)))).toEqual({ recordedMin: 2, missingMin: 0, isErratic: true });
});
