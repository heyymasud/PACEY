import { ApiError, OFFLINE } from "./api-fetch";

/** Potongan Server-Sent Events → event utuh; sisanya menunggu potongan berikutnya. */
export function parseEvents(buffer: string): { events: { type: string; data: unknown }[]; rest: string } {
  const blocks = buffer.split("\n\n");
  const rest = blocks.pop() ?? "";
  return {
    rest,
    events: blocks.flatMap((block) => {
      const type = /^event: (.+)$/m.exec(block)?.[1];
      const data = /^data: (.+)$/m.exec(block)?.[1];
      return type && data ? [{ type, data: JSON.parse(data) as unknown }] : [];
    }),
  };
}

/** POST yang jawabannya mengalir. Koneksi putus = ApiError status 0. */
export async function apiStream(path: string, body: unknown, onEvent: (event: { type: string; data: unknown }) => void): Promise<void> {
  const offline = () => { throw new ApiError(0, OFFLINE); };
  const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(offline);
  if (response.status === 401) window.location.reload(); // proxy.ts mengarahkan ke /masuk?next=…
  if (!response.ok || !response.body) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(response.status, payload?.error?.message ?? OFFLINE, payload?.error?.fields);
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read().catch(offline);
    if (done) return;
    const { events, rest } = parseEvents(buffer + value);
    buffer = rest;
    events.forEach(onEvent);
  }
}
