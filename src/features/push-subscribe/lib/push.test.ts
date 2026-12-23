import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiError, apiFetch } from "@/shared/api";
import { disablePush, enablePush, readPushStatus } from "./push";

vi.mock("@/shared/api", async (original) => ({ ...(await original<object>()), apiFetch: vi.fn() }));
const api = vi.mocked(apiFetch);
const old = { unsubscribe: vi.fn() };
const fresh = { unsubscribe: vi.fn() };
const pushManager = { getSubscription: vi.fn(), subscribe: vi.fn() };

function stubBrowser({ permission = "granted", userAgent = "Android", isSupported = true } = {}) {
  const registration = { pushManager };
  const serviceWorker = { register: vi.fn(async () => registration), ready: Promise.resolve(registration), getRegistration: async () => registration };
  const notification = { permission, requestPermission: async () => permission };
  vi.stubGlobal("navigator", { userAgent, maxTouchPoints: 5, ...(isSupported && { serviceWorker }) });
  vi.stubGlobal("window", isSupported ? { PushManager: {}, Notification: notification } : {});
  vi.stubGlobal("Notification", notification);
}
beforeEach(() => {
  vi.resetAllMocks();
  pushManager.getSubscription.mockResolvedValue(old);
  pushManager.subscribe.mockResolvedValue(fresh);
  api.mockImplementation(async (_path, options) => (options ? { isNew: true } : { publicKey: "kunci" }));
  stubBrowser();
});
afterEach(() => vi.unstubAllGlobals());

test("status: iPhone tanpa layar utama, browser lama, ditolak, server belum siap, mati, aktif", async () => {
  expect(await readPushStatus()).toBe("aktif");
  pushManager.getSubscription.mockResolvedValue(null);
  expect(await readPushStatus()).toBe("mati");
  api.mockResolvedValue({ publicKey: null });
  expect(await readPushStatus()).toBe("belum_siap");
  stubBrowser({ permission: "denied" });
  expect(await readPushStatus()).toBe("ditolak");
  stubBrowser({ isSupported: false });
  expect(await readPushStatus()).toBe("tidak_didukung");
  stubBrowser({ isSupported: false, userAgent: "iPhone" });
  expect(await readPushStatus()).toBe("pasang");
});

test("terdaftar untuk akun lain (409) → mati; galat lain diteruskan", async () => {
  const failWith = (status: number) => api.mockImplementation(async (_path, options) => {
    if (options) throw Object.assign(Object.create(ApiError.prototype) as ApiError, { status });
    return { publicKey: "kunci" };
  });
  failWith(409);
  expect(await readPushStatus()).toBe("mati");
  failWith(500);
  await expect(readPushStatus()).rejects.toMatchObject({ status: 500 });
});

test("menyalakan membuat langganan baru; izin ditolak tidak mendaftar; pesan browser diganti", async () => {
  expect(await enablePush()).toBe("aktif");
  expect(old.unsubscribe).toHaveBeenCalled();
  expect(api).toHaveBeenLastCalledWith("/api/push/subscribe", { method: "POST", body: fresh });
  pushManager.subscribe.mockRejectedValue(new Error("Registration failed"));
  await expect(enablePush()).rejects.toThrow("Browser ini belum bisa menerima notifikasi");
  api.mockClear();
  stubBrowser({ permission: "denied" });
  expect(await enablePush()).toBe("ditolak");
  expect(api).not.toHaveBeenCalled();
});

test("mematikan melepas langganan perangkat", async () => {
  await disablePush();
  expect(old.unsubscribe).toHaveBeenCalled();
});
