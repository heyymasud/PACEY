// Butuh DB termigrasi (tabel better-auth).
import { NextRequest } from "next/server";
import { afterAll, afterEach, expect, test, vi } from "vitest";
import { auth } from "@server/auth";
import { closeDb } from "@server/db";
import { proxy } from "./proxy";

const visit = (cookie?: string) => proxy(new NextRequest("http://localhost:3000/masuk", { headers: cookie ? { cookie } : {} }));

afterEach(() => vi.restoreAllMocks());
afterAll(() => closeDb());

test("tanpa cookie → form login", async () => {
  expect((await visit()).headers.get("location")).toBeNull();
});

test("cookie sesi tidak sah → form login, bukan dialihkan", async () => {
  expect((await visit("better-auth.session_token=basi.palsu")).headers.get("location")).toBeNull();
});

test("sesi sah → Hari ini", async () => {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({ session: {}, user: {} } as never);
  expect((await visit("better-auth.session_token=sah")).headers.get("location")).toBe("http://localhost:3000/hari-ini");
});

test("DB gagal → form login tetap terbuka", async () => {
  vi.spyOn(auth.api, "getSession").mockRejectedValue(new Error("DB mati"));
  expect((await visit("better-auth.session_token=sah")).headers.get("location")).toBeNull();
});
