// Ride yang dijeda dengan dua jam berbeda (BR-INS-09, EC-DAT-10, arsitektur § 3.3a): kecepatan dirapatkan seolah tanpa jeda, detak tetap di jam sebenarnya. Fungsi murni.
import { type HrStreams, type HrThresholds, type Sample, summarizeHr, sumSeconds, toSamples } from "./hr-summary";

export type RideTotals = { movingS: number; distanceM: number | null; avgSpeedMs: number | null };
export type ShiftThresholds = {
  /** Bagian yang tampak ganda minimal sebesar ini dari waktu gerak. */
  minRatio: number;
  /** Selisih terbesar "hanya kecepatan" dan "hanya detak", dari yang lebih lama. */
  diffMaxRatio: number;
  /** Selisih waktu gerak yang masih dianggap cocok dengan jarak ÷ kecepatan rata-rata. */
  timeErrorMax: number;
};

const hasBpm = ({ bpm }: Sample) => bpm !== null;
const hasSpeed = ({ speed }: Sample) => speed !== null;

/**
 * Detik yang benar-benar dikayuh, atau null = jamnya tidak bergeser. Tanpa detak tidak ada kembarannya untuk dibandingkan:
 * yang dihitung titik kosong setelah kecepatan terakhir. GPS yang mati dari jeda sampai selesai terlihat sama, jadi ikut terpotong.
 */
function findRidingS(samples: Sample[], { movingS, distanceM, avgSpeedMs }: RideTotals, t: ShiftThresholds): number | null {
  if (!distanceM || !avgSpeedMs || !samples.some(({ beforeStop }) => beforeStop)) return null;
  const withSpeed = samples.filter(hasSpeed);
  const lastSpeedS = withSpeed.at(-1)?.startS ?? 0;
  const isHrRecorded = samples.some(hasBpm);
  const ridingS = sumSeconds(withSpeed.filter(({ moving }) => moving));
  const extraS = sumSeconds(samples.filter((s) => !hasSpeed(s) && (isHrRecorded ? hasBpm(s) : s.startS > lastSpeedS)));
  const speedOnlyS = isHrRecorded ? sumSeconds(withSpeed.filter((s) => !hasBpm(s))) : extraS;

  const isTwin = Math.min(speedOnlyS, extraS) >= t.minRatio * ridingS && Math.abs(speedOnlyS - extraS) <= t.diffMaxRatio * Math.max(speedOnlyS, extraS);
  const expectedS = distanceM / avgSpeedMs;
  const isExpected = (seconds: number) => Math.abs(seconds - expectedS) <= t.timeErrorMax * expectedS;
  return isTwin && !isExpected(movingS) && isExpected(ridingS) ? ridingS : null;
}

const pick = ({ time, heartrate, velocity }: HrStreams, isKept: (i: number) => boolean): HrStreams => {
  const keep = (values: HrStreams["time"]) => values.filter((_, i) => isKept(i));
  return { time: keep(time), heartrate: keep(heartrate), velocity: keep(velocity) };
};

/**
 * Ringkasan satu ride; `correctedMovingS` terisi bila waktu gerak dari intervals.icu kelebihan. Detaknya lalu dihitung sekali di jamnya sendiri, tanpa kecepatan
 * yang tidak sejajar, jadi detik berhenti yang detaknya terekam ikut masuk zona. Detak yang masih kurang dari waktu gerak = hilang sungguhan.
 */
export function summarizeRide(streams: HrStreams, totals: RideTotals, { limits, targetZone }: { limits: readonly number[]; targetZone: number | null }, hr: HrThresholds, shift: ShiftThresholds) {
  const ridingS = findRidingS(toSamples(streams, hr), totals, shift);
  if (ridingS === null) return { ...summarizeHr(streams, limits, targetZone, hr), correctedMovingS: null };

  const beats = pick(streams, (i) => Boolean(streams.heartrate[i]));
  const isHrRecorded = beats.time.length > 0;
  const track = isHrRecorded ? { ...beats, velocity: [] } : pick(streams, (i) => streams.velocity[i] != null);
  const result = summarizeHr(track, limits, targetZone, hr);
  const isHrMissing = isHrRecorded && ridingS - result.summary.movingS > hr.dropoutRatioMax * ridingS;
  return {
    ...result,
    quality: isHrMissing ? ("rusak" as const) : result.quality,
    summary: { ...result.summary, movingS: Math.max(ridingS, result.summary.movingS) },
    correctedMovingS: ridingS,
  };
}
