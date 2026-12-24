// Ringkasan stream HR (arsitektur § 3.3a, FR-DAT-05, BR-INS-01): murni, tanpa I/O. Ambang T3 diteruskan pemanggil.
type Samples = readonly (number | null)[];

export type HrStreams = { time: Samples; heartrate: Samples; velocity: Samples };

export type HrThresholds = {
  movingSpeedMinMs: number;
  dropoutRatioMax: number;
  jumpBpmPerS: number;
  jumpCountMax: number;
  maxSampleGapS: number;
};

export type HrQuality = "ok" | "rusak" | "tidak_ada";
/** Detik sejak awal aktivitas. */
export type Segment = { startS: number; durationS: number };

export type HrSummary = {
  movingS: number;
  /** Detik bergerak per zona; indeks 0 = Zona 1. Kosong bila batas zona tidak diketahui. */
  zoneS: number[];
  aboveTarget: Segment[];
  /** Di zona target atau di atasnya, dalam detik BERGERAK: bahan jendela blok inti sesi berat (BR-INS-02). */
  inTarget: Segment[];
};

type Sample = { startS: number; durationS: number; moving: boolean; bpm: number | null; beforeStop: boolean };

/** Rekaman "smart recording" tidak per detik: tiap titik mewakili waktu sampai titik berikutnya, kecuali jeda panjang (perekaman berhenti). */
function toSamples({ time, heartrate, velocity }: HrStreams, thresholds: HrThresholds): Sample[] {
  return time.flatMap((startS, i) => {
    if (startS === null) return [];
    const gap = (time[i + 1] ?? startS + 1) - startS;
    const beforeStop = gap > thresholds.maxSampleGapS;
    const speed = velocity[i] ?? null;
    return [{
      startS,
      durationS: beforeStop ? 1 : gap,
      beforeStop,
      moving: speed === null || speed >= thresholds.movingSpeedMinMs, // kecepatan tidak diketahui (GPS hilang, tanpa stream): perekaman jalan, jadi dianggap bergerak
      bpm: heartrate[i] || null,
    }];
  });
}

function countJumps(samples: Sample[], jumpBpmPerS: number): number {
  const valid = samples.filter((s) => s.bpm !== null);
  return valid.filter((s, i) => {
    const previous = valid[i - 1];
    return previous !== undefined && Math.abs((s.bpm ?? 0) - (previous.bpm ?? 0)) > jumpBpmPerS * (s.startS - previous.startS);
  }).length;
}

function sumSeconds(samples: Sample[]): number {
  return samples.reduce((total, s) => total + s.durationS, 0);
}

function findSegmentsAbove(samples: Sample[], limitBpm: number): Segment[] {
  const segments: Segment[] = [];
  let open: Segment | undefined;
  for (const s of samples) {
    if (!s.moving || s.bpm === null || s.bpm <= limitBpm) {
      open = undefined;
    } else if (open) {
      open.durationS += s.durationS;
    } else {
      open = { startS: s.startS, durationS: s.durationS };
      segments.push(open);
    }
    if (s.beforeStop) open = undefined;
  }
  return segments;
}

/** Seperti findSegmentsAbove, tetapi sumbu waktunya hanya detik bergerak. */
function findMovingRuns(moving: Sample[], floorBpm: number): Segment[] {
  const runs: Segment[] = [];
  let elapsedS = 0;
  for (const { bpm, durationS } of moving) {
    const last = runs.at(-1);
    if (bpm !== null && bpm > floorBpm) {
      if (last && last.startS + last.durationS === elapsedS) last.durationS += durationS;
      else runs.push({ startS: elapsedS, durationS });
    }
    elapsedS += durationS;
  }
  return runs;
}

/** HR tertinggi yang bertahan di dua titik berurutan: satu titik melonjak sendirian adalah salah baca sensor. */
function findMaxBpm(samples: Sample[]): number | null {
  const held = samples.map((s, i) => Math.min(s.bpm ?? 0, samples[i + 1]?.bpm ?? 0));
  return held.reduce((max, bpm) => Math.max(max, bpm), 0) || null;
}

/** zoneLimits = batas atas tiap zona (bpm, inklusif) dari intervals.icu; targetZone mulai 1, null untuk ride bebas. */
export function summarizeHr(streams: HrStreams, zoneLimits: readonly number[], targetZone: number | null, thresholds: HrThresholds): { quality: HrQuality; summary: HrSummary; maxBpm: number | null } {
  const samples = toSamples(streams, thresholds);
  const moving = samples.filter((s) => s.moving);
  const movingS = sumSeconds(moving);

  const zoneS = zoneLimits.map(() => 0);
  for (const s of moving) {
    if (s.bpm === null || zoneS.length === 0) continue;
    const bpm = s.bpm;
    const found = zoneLimits.findIndex((limit) => bpm <= limit);
    const index = found === -1 ? zoneS.length - 1 : found; // di atas HR maks → zona tertinggi
    zoneS[index] = (zoneS[index] ?? 0) + s.durationS;
  }
  const targetLimit = targetZone === null ? undefined : zoneLimits[targetZone - 1];
  const summary = {
    movingS,
    zoneS,
    aboveTarget: targetLimit === undefined ? [] : findSegmentsAbove(samples, targetLimit),
    inTarget: targetZone === null || targetLimit === undefined ? [] : findMovingRuns(moving, zoneLimits[targetZone - 2] ?? 0),
  };

  if (samples.every((s) => s.bpm === null)) return { quality: "tidak_ada", summary, maxBpm: null };
  const withoutHrS = sumSeconds(moving.filter((s) => s.bpm === null));
  const broken = withoutHrS > thresholds.dropoutRatioMax * movingS || countJumps(samples, thresholds.jumpBpmPerS) > thresholds.jumpCountMax;
  return { quality: broken ? "rusak" : "ok", summary, maxBpm: findMaxBpm(samples) };
}
