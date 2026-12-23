/** Batas kategori resmi US AQI (EPA), inklusif. */
const LEVELS: { max: number; label: string }[] = [
  { max: 50, label: "baik" }, { max: 100, label: "sedang" }, { max: 150, label: "kurang sehat untuk yang sensitif" }, { max: 200, label: "tidak sehat" }, { max: 300, label: "sangat tidak sehat" },
];
export const airLabel = (aqi: number) => LEVELS.find(({ max }) => aqi <= max)?.label ?? "berbahaya";
