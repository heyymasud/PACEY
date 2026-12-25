// Rute GPX → jarak, elevasi, profil, tanjakan, dan water station (FR-EVT-08). Koordinat hanya dipakai menghitung, tidak dikembalikan.
export type Climb = { fromKm: number; toKm: number; gainM: number; gradePct: number };
export type RouteSummary = { distanceKm: number; elevationM: number | null; profile: { km: number; m: number }[]; climbs: Climb[]; waterStationsKm: number[] };

type Point = { lat: number; lon: number; ele: number | null };

const EARTH_M = 6_371_000;
/** Titik GPS dirapikan ke jarak tetap supaya derau elevasinya tidak terhitung sebagai tanjakan. */
const GRID_M = 100;
const SMOOTH_STEPS = 2;
const NOISE_M = 5;
const MIN_ROUTE_M = 1_000;
export const MAX_ROUTE_M = 1_000_000;
const MIN_CLIMB_GAIN_M = 30;
const MIN_CLIMB_GRADE = 0.03;
/** Turun lebih dari ini, atau mendatar sejauh ini, mengakhiri tanjakan. */
const CLIMB_DROP_M = 10;
const CLIMB_FLAT_M = 500;
export const MAX_CLIMBS = 12;
export const MAX_PROFILE = 121;
export const MAX_STATIONS = 30;
/** Waypoint lebih jauh dari ini tidak berada di rute. */
const STATION_MAX_M = 500;
const STATION = /water|\bair\b|minum|\bws\s?\d*\b|feed|hydrat|hidrasi|refresh|pit\s?stop/i;

const toRad = (deg: number) => (deg * Math.PI) / 180;
function metersBetween(a: Point, b: Point): number {
  const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

const readNumber = (text: string, pattern: RegExp) => {
  const found = pattern.exec(text)?.[1];
  const value = found === undefined ? Number.NaN : Number(found);
  return Number.isFinite(value) ? value : null;
};

/** Potongan per titik, jadi waktunya sebanding dengan ukuran file. ponytail: awalan namespace (`<gpx:trkpt`) tidak dibaca; pakai parser XML bila ada yang memakainya. */
function readPoints(xml: string, tag: string): { point: Point; body: string }[] {
  return xml.split(new RegExp(`<${tag}\\s`)).slice(1).flatMap((chunk) => {
    const end = chunk.indexOf(">");
    const head = chunk.slice(0, end);
    const close = chunk.indexOf(`</${tag}>`);
    const body = close > end ? chunk.slice(end + 1, close) : "";
    const lat = readNumber(head, /\blat=["']([^"']{1,30})["']/);
    const lon = readNumber(head, /\blon=["']([^"']{1,30})["']/);
    if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return [];
    return [{ point: { lat, lon, ele: readNumber(body, /<ele>([^<]{1,30})<\/ele>/) }, body }];
  });
}

/** Elevasi tiap GRID_M, diratakan; null bila elevasinya tidak lengkap. */
function gridElevation(points: Point[], at: number[]): number[] | null {
  if (points.some(({ ele }) => ele === null)) return null;
  const total = at.at(-1) ?? 0;
  const raw: number[] = [];
  let i = 0;
  for (let m = 0; m <= total; m += GRID_M) {
    while (i < at.length - 2 && (at[i + 1] ?? 0) < m) i++;
    const [from, to, low, high] = [at[i] ?? 0, at[i + 1] ?? 0, points[i]?.ele ?? 0, points[i + 1]?.ele ?? 0];
    raw.push(to > from ? low + ((high - low) * (m - from)) / (to - from) : low);
  }
  return raw.map((_, index) => {
    const near = raw.slice(Math.max(0, index - SMOOTH_STEPS), index + SMOOTH_STEPS + 1);
    return Math.round((near.reduce((sum, value) => sum + value, 0) / near.length) * 10) / 10; // tanpa pembulatan, jalan datar tampak terus naik
  });
}

/** Naik-turun di bawah NOISE_M diabaikan. */
function sumGain(grid: number[]): number {
  let gain = 0;
  let low = grid[0] ?? 0;
  let high = low;
  for (const ele of grid) {
    if (ele > high) high = ele;
    if (high - ele > NOISE_M || ele < low) {
      if (high - low > NOISE_M) gain += high - low;
      low = ele;
      high = ele;
    }
  }
  return gain + (high - low > NOISE_M ? high - low : 0);
}

function findClimbs(grid: number[]): Climb[] {
  const climbs: Climb[] = [];
  const at = (index: number) => grid[index] ?? 0;
  let start = 0;
  while (start < grid.length - 1) {
    if (at(start + 1) <= at(start)) { start++; continue; }
    let top = start;
    for (let i = start + 1; i < grid.length && at(top) - at(i) <= CLIMB_DROP_M && (i - top) * GRID_M <= CLIMB_FLAT_M; i++) if (at(i) > at(top)) top = i;
    const gain = at(top) - at(start);
    const grade = gain / Math.max(GRID_M, (top - start) * GRID_M);
    if (gain >= MIN_CLIMB_GAIN_M && grade >= MIN_CLIMB_GRADE) {
      climbs.push({ fromKm: (start * GRID_M) / 1000, toKm: (top * GRID_M) / 1000, gainM: Math.round(gain), gradePct: Math.round(grade * 1000) / 10 });
      start = top;
    } else start++;
  }
  // Yang terbesar saja, tetap menurut urutan rute.
  return climbs.toSorted((a, b) => b.gainM - a.gainM).slice(0, MAX_CLIMBS).sort((a, b) => a.fromKm - b.fromKm);
}

function sampleProfile(grid: number[]): RouteSummary["profile"] {
  const count = Math.min(MAX_PROFILE, grid.length);
  return Array.from({ length: count }, (_, i) => {
    const index = Math.round((i * (grid.length - 1)) / Math.max(1, count - 1));
    return { km: (index * GRID_M) / 1000, m: Math.round(grid[index] ?? 0) };
  });
}

function findStations(xml: string, points: Point[], at: number[]): number[] {
  const stations = readPoints(xml, "wpt").filter(({ body }) => STATION.test(body.replace(/<extensions>[\s\S]*$/, ""))).slice(0, MAX_STATIONS).flatMap(({ point }) => {
    const distances = points.map((other) => metersBetween(point, other));
    const nearest = distances.reduce((best, meters, i) => (meters < (distances[best] ?? Infinity) ? i : best), 0);
    return (distances[nearest] ?? Infinity) <= STATION_MAX_M ? [Math.round((at[nearest] ?? 0) / 100) / 10] : [];
  });
  return [...new Set(stations)].filter((km) => km > 0).sort((a, b) => a - b);
}

/** null = tidak ada rute yang bisa dibaca. */
export function readRoute(xml: string): RouteSummary | null {
  const track = readPoints(xml, "trkpt");
  const points = (track.length > 1 ? track : readPoints(xml, "rtept")).map(({ point }) => point);
  if (points.length < 2) return null;
  let total = 0;
  const at = points.map((point, i) => { const before = points[i - 1]; return (total += before ? metersBetween(before, point) : 0); });
  if (total < MIN_ROUTE_M || total > MAX_ROUTE_M) return null;
  const grid = gridElevation(points, at);
  return {
    distanceKm: Math.round(total / 100) / 10, elevationM: grid && Math.round(sumGain(grid)), profile: grid ? sampleProfile(grid) : [], climbs: grid ? findClimbs(grid) : [],
    waterStationsKm: findStations(xml, points, at),
  };
}
