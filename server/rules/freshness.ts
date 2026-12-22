/** Kesegaran % = (CTL − ATL) / CTL × 100 (BR-DAT-03). CTL 0 atau data belum ada → null (tidak ditampilkan, sinyal tidak dievaluasi). */
export function freshnessPct(ctl: number | null, atl: number | null): number | null {
  if (!ctl || atl === null) return null;
  return ((ctl - atl) / ctl) * 100;
}
