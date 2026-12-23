/** Kesegaran % = (CTL − ATL) / CTL × 100 (BR-DAT-03). CTL 0 atau data belum ada → null (tidak ditampilkan, sinyal tidak dievaluasi). */
export function freshnessPct(ctl: number | null, atl: number | null): number | null {
  if (!ctl || atl === null) return null;
  return ((ctl - atl) / ctl) * 100;
}

export type FreshnessLabel = "segar" | "seimbang" | "sedikit_lelah" | "lelah";

/** Label tampilan Kesegaran (arsitektur § 8.2), batas bawah inklusif. Sinyal keselamatan memakai saf.form_pct_min, bukan ini. */
export function freshnessLabel(pct: number): FreshnessLabel {
  if (pct > 5) return "segar";
  if (pct >= -10) return "seimbang";
  return pct >= -30 ? "sedikit_lelah" : "lelah";
}
