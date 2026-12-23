import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { IntervalsAuthError, IntervalsDeferredError, IntervalsHttpError, NotConnectedError } from "@server/intervals/errors";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "@server/session/errors";
import { z } from "zod";
import { withSession } from "./handler";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@server/auth", () => ({ auth: { api: { getSession } } }));

const APP = "https://uji.local";
const post = (origin?: string) => new Request(`${APP}/api/x`, { method: "POST", headers: origin ? { origin } : {} });
const ok = async (userId: string) => Response.json({ userId });

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_URL", APP);
  getSession.mockResolvedValue({ user: { id: "u1" } });
});
afterAll(() => vi.unstubAllEnvs());

test("CSRF: non-GET tanpa Origin aplikasi ditolak sebelum handler jalan", async () => {
  const handler = vi.fn(ok);
  expect((await withSession(handler)(post())).status).toBe(403);
  expect((await withSession(handler)(post("https://jahat.example"))).status).toBe(403);
  expect(handler).not.toHaveBeenCalled();
  expect((await withSession(handler)(new Request(`${APP}/api/x`))).status).toBe(200);
});

test("tanpa sesi → 401; dengan sesi userId diteruskan", async () => {
  expect(await (await withSession(ok)(post(APP))).json()).toEqual({ userId: "u1" });
  getSession.mockResolvedValue(null);
  expect((await withSession(ok)(post(APP))).status).toBe(401);
});

test.each([
  [new z.ZodError([]), 400, "VALIDATION"],
  [new IntervalsAuthError(), 422, "INTERVALS_REJECTED"],
  [new NotConnectedError(), 409, "NOT_CONNECTED"],
  [new IntervalsDeferredError(new Date(Date.now() + 5000), "429"), 429, "INTERVALS_LIMIT"],
  [new IntervalsHttpError(502, "/x"), 503, "INTERVALS_UNAVAILABLE"],
  [new SessionNotFoundError(), 404, "NOT_FOUND"],
  [new SessionStateError("Sudah lewat."), 409, "SESSION_STATE"],
  [new RuleViolationError([{ rule: "BR-PRG-02", message: "Berurutan." }]), 422, "RULE_VIOLATION"],
  [new Error("rahasia internal"), 500, "INTERNAL"],
])("%s → %i %s, tanpa membocorkan detail", async (error, status, code) => {
  const response = await withSession(async () => { throw error; })(post(APP));
  const text = await response.text();
  expect(response.status).toBe(status);
  expect(JSON.parse(text).error.code).toBe(code);
  expect(text).not.toContain("rahasia internal");
});
