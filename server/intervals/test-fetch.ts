// Pembantu uji: ganti fetch dengan jawaban intervals.icu palsu per path (hanya diimpor *.test.ts).
import { vi } from "vitest";

type Reply = unknown | ((url: URL) => Response);

/** Kunci = awalan path setelah /api/v1; yang terpanjang menang. Path lain → 404. */
export function stubIntervals(replies: Record<string, Reply>) {
  const calls: { url: URL; headers: Headers }[] = [];
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    calls.push({ url, headers: new Headers(init?.headers) });
    const path = url.pathname.replace("/api/v1", "");
    const key = Object.keys(replies).filter((k) => path.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    if (key === undefined) return new Response("tidak ada", { status: 404 });
    const reply = replies[key];
    return typeof reply === "function" ? (reply as (url: URL) => Response)(url) : Response.json(reply);
  });
  return calls;
}

export function fakeActivity(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id, type: "Ride", source: "HUAWEI", device_name: "Jam Uji", start_date: "2026-12-20T23:10:00Z", start_date_local: "2026-12-21T06:10:00",
    moving_time: 3600, distance: 20000, total_elevation_gain: 50, average_speed: 5.5, icu_training_load: 40,
    icu_hr_zones: [120, 140, 155, 170, 190], analyzed: "2026-12-21T01:00:00Z", ...overrides,
  };
}
