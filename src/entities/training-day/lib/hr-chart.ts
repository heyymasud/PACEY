import type { RideHr } from "../model/types";

const PADDING = { top: 0.08, bottom: 0.3 };
const FULL = 100;
const fixed = (value: number) => value.toFixed(2);

type Point = { x: number; y: number };
export type HrChartShape = { line: string; area: string; /** Rentang menit berurutan di zona yang sama. */ bands: { zone: number; x: number; width: number }[]; /** Garis patokan, bpm. */ guides: { bpm: number; y: number }[] };

function smooth(points: Point[]): string {
  return points.map(({ x, y }, i) => {
    const previous = points[i - 1];
    if (!previous) return `M${fixed(x)} ${fixed(y)}`;
    const middle = fixed((previous.x + x) / 2);
    return `C${middle} ${fixed(previous.y)} ${middle} ${fixed(y)} ${fixed(x)} ${fixed(y)}`;
  }).join("");
}

/** Batas zona target; tanpa target, detak terendah dan tertinggi di grafik. */
function guideBpm({ limits }: RideHr, target: number | null, values: number[]): number[] {
  const top = target === null ? undefined : limits[target - 1];
  if (target === null || top === undefined) return [...new Set([Math.min(...values), Math.max(...values)])];
  const below = limits[target - 2];
  return below === undefined ? [top] : [below + 1, top];
}

/** Bentuk grafik dalam bidang 100 × 100 yang direntangkan ke ukuran wadahnya. null = terlalu pendek untuk digambar. */
export function hrChartShape(hr: RideHr, target: number | null): HrChartShape | null {
  const { perMinute, limits } = hr;
  const values = perMinute.filter((bpm) => bpm !== null);
  if (values.length < 2) return null;
  const guides = guideBpm(hr, target, values);
  const low = Math.min(...values, ...guides);
  const high = Math.max(...values, ...guides);
  const span = Math.max(1, high - low);
  const step = FULL / (perMinute.length - 1);
  const toY = (bpm: number) => ((high + span * PADDING.top - bpm) / (span * (1 + PADDING.top + PADDING.bottom))) * FULL;

  const segments: Point[][] = [[]];
  const bands: HrChartShape["bands"] = [];
  let lastZone: number | null = null;
  perMinute.forEach((bpm, i) => {
    if (bpm === null) {
      segments.push([]);
      lastZone = null;
      return;
    }
    segments.at(-1)?.push({ x: i * step, y: toY(bpm) });
    if (limits.length === 0) return; // batas zona tidak diketahui: garisnya saja
    const found = limits.findIndex((limit) => bpm <= limit);
    const zone = found === -1 ? limits.length : found + 1;
    const last = bands.at(-1);
    if (last && lastZone === zone) last.width += step;
    else bands.push({ zone, x: (i - 0.5) * step, width: step });
    lastZone = zone;
  });
  const drawn = segments.filter((points) => points.length > 1); // satu menit di antara dua jeda tidak bisa menjadi garis
  if (drawn.length === 0) return null;
  return {
    line: drawn.map(smooth).join(""),
    area: drawn.map((points) => `${smooth(points)}V${FULL}H${fixed(points[0]?.x ?? 0)}Z`).join(""),
    bands,
    guides: guides.map((bpm) => ({ bpm, y: toY(bpm) })),
  };
}
