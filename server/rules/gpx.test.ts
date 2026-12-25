import { describe, expect, test } from "vitest";
import { MAX_PROFILE, readRoute } from "./gpx";

const M_PER_DEG = 111_195;
/** Rute lurus ke utara; `eleAt` = elevasi pada meter ke-n. */
const track = (lengthM: number, eleAt: ((m: number) => number) | null, extra = "", stepM = 50) => {
  const points = Array.from({ length: Math.round(lengthM / stepM) + 1 }, (_, i) => `<trkpt lat="${-7 + (i * stepM) / M_PER_DEG}" lon="107.6">${eleAt ? `<ele>${eleAt(i * stepM)}</ele>` : ""}</trkpt>`);
  return `<?xml version="1.0"?><gpx version="1.1">${extra}<trk><trkseg>${points.join("\n")}</trkseg></trk></gpx>`;
};
const waypoint = (m: number, name: string, lon = 107.6) => `<wpt lat="${-7 + m / M_PER_DEG}" lon="${lon}"><name>${name}</name></wpt>`;

describe("readRoute (FR-EVT-08)", () => {
  test("jarak, elevasi, dan satu tanjakan 5% sejauh 4 km", () => {
    const route = readRoute(track(20_000, (m) => 100 + Math.min(200, Math.max(0, m - 10_000) * 0.05)));
    expect(route).toMatchObject({ distanceKm: 20, climbs: [{ gradePct: 4.5 }] }); // perataan melebarkan kaki dan puncaknya sedikit
    expect(route?.elevationM).toBeGreaterThan(190);
    expect(route?.elevationM).toBeLessThanOrEqual(200);
    expect(route?.climbs[0]?.fromKm).toBeCloseTo(10, 0);
    expect(route?.climbs[0]?.toKm).toBeCloseTo(14, 0);
    expect(route?.profile.length).toBeLessThanOrEqual(MAX_PROFILE);
    expect(route?.profile.at(-1)).toEqual({ km: 19.9, m: 300 }); // titik terakhir pada kisi 100 m
  });

  test("derau GPS di jalan datar bukan tanjakan", () => {
    expect(readRoute(track(30_000, (m) => 50 + 3 * Math.sin(m)))).toMatchObject({ elevationM: 0, climbs: [] });
  });

  test("water station dari waypoint: yang namanya cocok dan berada di rute", () => {
    const extra = [waypoint(12_000, "Water Station 1"), waypoint(5_000, "Pos air minum"), waypoint(8_000, "Foto"), waypoint(9_000, "WS 2", 107.7), waypoint(3_000, "Pantai Pairaya")].join("");
    expect(readRoute(track(20_000, null, extra))).toEqual({ distanceKm: 20, elevationM: null, profile: [], climbs: [], waterStationsKm: [5, 12] });
  });

  test.each([["kosong", ""], ["bukan GPX", "%PDF-1.7 <trkpt"], ["satu titik", '<gpx><trkpt lat="1" lon="1"></trkpt></gpx>'], ["koordinat ngawur", '<gpx><trkpt lat="999" lon="1"/><trkpt lat="abc" lon="1"/></gpx>'],
    ["terlalu pendek", track(500, null)], ["melompat ribuan km", '<gpx><trkpt lat="0" lon="0"/><trkpt lat="80" lon="170"/></gpx>']])("%s → null", (_name, xml) => expect(readRoute(xml)).toBeNull());

  test("atribut terbalik, kutip tunggal, dan rute <rtept> terbaca", () => {
    expect(readRoute("<gpx><rte><rtept lon='107.6' lat='-7'/><rtept\n lon='107.6' lat='-7.1'/></rte></gpx>")?.distanceKm).toBeCloseTo(11.1, 1);
  });

  test("file besar tanpa penutup selesai cepat", () => {
    const startedAt = Date.now();
    readRoute(`<gpx>${'<trkpt lat="1" lon="1"><ele>'.repeat(200_000)}`);
    expect(Date.now() - startedAt).toBeLessThan(2_000);
  });
});
