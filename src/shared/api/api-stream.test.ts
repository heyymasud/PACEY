import { afterEach, expect, test, vi } from "vitest";
import { apiStream, parseEvents } from "./api-stream";

afterEach(() => vi.unstubAllGlobals());

test("event yang terpotong di tengah menunggu sisanya", () => {
  const first = parseEvents('event: token\ndata: {"text":"Ha');
  expect(first).toEqual({ events: [], rest: 'event: token\ndata: {"text":"Ha' });
  expect(parseEvents(`${first.rest}lo"}\n\nevent: done\n`)).toEqual({ events: [{ type: "token", data: { text: "Halo" } }], rest: "event: done\n" });
});

test("galat sebelum mengalir membawa pesan server; huruf non-ASCII yang terbelah tetap utuh", async () => {
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { message: "Tulis pesanmu." } }), { status: 400 }));
  await expect(apiStream("/x", {}, () => undefined)).rejects.toMatchObject({ status: 400, message: "Tulis pesanmu." });
  const bytes = new TextEncoder().encode('event: token\ndata: {"text":"1–2"}\n\n');
  const cut = bytes.indexOf(0xe2) + 1;
  vi.stubGlobal("fetch", async () => new Response(new ReadableStream({ start(c) { c.enqueue(bytes.slice(0, cut)); c.enqueue(bytes.slice(cut)); c.close(); } })));
  const seen: unknown[] = [];
  await apiStream("/x", {}, ({ data }) => seen.push(data));
  expect(seen).toEqual([{ text: "1–2" }]);
});
