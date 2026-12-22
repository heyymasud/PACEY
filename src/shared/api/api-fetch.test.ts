import { afterEach, expect, test, vi } from "vitest";
import { apiFetch } from "./api-fetch";

afterEach(() => vi.unstubAllGlobals());
const reply = (status: number, body: string) => vi.stubGlobal("fetch", async () => new Response(body, { status }));

test("galat server membawa pesan dan galat per field", async () => {
  reply(400, JSON.stringify({ error: { message: "Data tidak valid.", fields: { sex: ["Pilih salah satu."] } } }));
  await expect(apiFetch("/x")).rejects.toMatchObject({ status: 400, message: "Data tidak valid.", fields: { sex: ["Pilih salah satu."] } });
});

test("jaringan putus dan balasan bukan JSON → pesan yang bisa ditampilkan", async () => {
  vi.stubGlobal("fetch", async () => { throw new TypeError("network"); });
  await expect(apiFetch("/x")).rejects.toMatchObject({ status: 0, message: "Tidak bisa terhubung. Periksa koneksi lalu coba lagi." });
  reply(502, "<html>");
  await expect(apiFetch("/x")).rejects.toMatchObject({ status: 502, message: "Tidak bisa terhubung. Periksa koneksi lalu coba lagi." });
});
