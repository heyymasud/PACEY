export const CHART = { width: 100, height: 40 } as const;

export type TrendValue = { date: string; value: number };

/** Titik grafik; x menurut tanggal supaya hari tanpa data tidak merapatkan garis, y dari nilai terkecil ke terbesar. */
export function trendLine(points: TrendValue[]): [x: number, y: number][] {
  const times = points.map(({ date }) => Date.parse(date));
  const values = points.map(({ value }) => value);
  const [start, end, low, high] = [Math.min(...times), Math.max(...times), Math.min(...values), Math.max(...values)];
  const scale = (value: number, from: number, to: number) => (to === from ? 0.5 : (value - from) / (to - from));
  return points.map(({ value }, i) => [scale(times[i] ?? start, start, end) * CHART.width, (1 - scale(value, low, high)) * CHART.height]);
}
