import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { AiInvalidOutputError, AiUnavailableError, generateJson, parseJson, toAiError } from "./client";

vi.mock("../config", () => ({ getConfig: async () => "pacey" }));

const schema = z.object({ ok: z.boolean() });
let server: Server;
let received: { headers: Record<string, unknown>; body: Record<string, unknown> } | undefined;
let reply: { status: number; content: string; raw?: string };
const ask = (signal = AbortSignal.timeout(5_000)) => generateJson({ task: "program", userId: null, system: "s", user: "u", schema, signal });

beforeEach(async () => {
  reply = { status: 200, content: '{"ok":true}' };
  server = createServer((request, response) => {
    let raw = "";
    request.on("data", (chunk) => (raw += chunk)).on("end", () => {
      received = { headers: request.headers, body: JSON.parse(raw) };
      response.writeHead(reply.status, { "content-type": "application/json" });
      response.end(reply.raw ?? JSON.stringify({ model: "groq/x", choices: [{ message: { role: "assistant", content: reply.content } }] }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  vi.stubEnv("AI_ROUTER_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`);
  vi.stubEnv("AI_ROUTER_API_KEY", "kunci-uji");
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await new Promise((resolve) => server.close(resolve));
});

test("meminta JSON sesuai skema ke 9Router tanpa pemampatan prompt", async () => {
  expect(await ask()).toEqual({ ok: true });
  expect(received?.headers).toMatchObject({ authorization: "Bearer kunci-uji", "x-9router-token-saver": "off" });
  expect(received?.body).toMatchObject({ model: "pacey", reasoning_effort: "low", response_format: { type: "json_schema", json_schema: { strict: true, schema: { required: ["ok"], additionalProperties: false } } } });
});

test("jawaban di luar skema bisa diulang; limit, router mati, dan belum dikonfigurasi langsung ke cadangan", async () => {
  reply.content = '{"ok":"ya"}';
  await expect(ask()).rejects.toThrow(AiInvalidOutputError);
  reply.status = 429;
  await expect(ask()).rejects.toThrow(AiUnavailableError);
  vi.stubEnv("AI_ROUTER_URL", "http://127.0.0.1:1/v1");
  await expect(ask()).rejects.toThrow(AiUnavailableError);
  vi.stubEnv("AI_ROUTER_API_KEY", "");
  await expect(ask()).rejects.toThrow(AiUnavailableError);
});

test.each(["", "null", "{}", '{"choices":[{}]}'])("balasan 200 tanpa isi (%j) → bisa diulang lalu cadangan", async (raw) => {
  reply.raw = raw;
  await expect(ask()).rejects.toThrow(AiInvalidOutputError);
});

test("JSON yang ditolak penyedia sendiri (Groq 400) diulang, bukan dianggap AI mati", () => {
  expect(toAiError(new Error('400 {"code":"json_validate_failed"}'))).toBeInstanceOf(AiInvalidOutputError);
  expect(toAiError(new Error("400 model_not_found"))).toBeInstanceOf(AiUnavailableError);
});

test("pagar kode di sekitar JSON dibuang; bukan JSON ditolak", () => {
  expect(parseJson('```json\n{"ok":true}\n```', schema)).toEqual({ ok: true });
  expect(() => parseJson("Tentu! Ini programmu", schema)).toThrow(AiInvalidOutputError);
});
