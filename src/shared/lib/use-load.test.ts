import { beforeEach, expect, test, vi } from "vitest";
import { useLoad } from "./use-load";

// Tanpa DOM: hook React diganti penampung state sederhana; yang diuji hanya aturan muat/galat.
const state = vi.hoisted(() => ({ values: [] as unknown[], next: 0, effects: [] as (() => void)[] }));
vi.mock("react", () => ({
  useState: (initial: unknown) => {
    const index = state.next++;
    if (index >= state.values.length) state.values.push(initial);
    return [state.values[index], (value: unknown) => { state.values[index] = typeof value === "function" ? value(state.values[index]) : value; }];
  },
  useCallback: (callback: unknown) => callback,
  useEffect: (effect: () => void) => { state.effects.push(effect); },
}));

const beginRender = () => { state.next = 0; state.effects = []; };
const useRender = (load: () => Promise<string>) => { beginRender(); return useLoad(load); };
beforeEach(() => { state.values = []; });

test("dimuat saat tampil; galat awal ditampilkan dan hilang setelah berhasil dicoba lagi", async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error("putus")).mockResolvedValueOnce("isi");
  useRender(load);
  state.effects[0]?.();
  await vi.waitFor(() => expect(useRender(load).error?.message).toBe("putus"));
  useRender(load).retry();
  await vi.waitFor(() => expect(useRender(load)).toMatchObject({ data: "isi", error: null }));
});

test("reload yang gagal melempar ke pemanggil dan membiarkan data lama", async () => {
  const load = vi.fn().mockResolvedValueOnce("lama").mockRejectedValueOnce(new Error("putus"));
  await useRender(load).reload();
  await expect(useRender(load).reload()).rejects.toThrow("putus");
  expect(useRender(load)).toMatchObject({ data: "lama", error: null });
});

test("refresh setelah menyimpan tidak melempar: tiap gagal dihitung sampai berhasil dimuat", async () => {
  const load = vi.fn().mockResolvedValueOnce("lama").mockRejectedValueOnce(new Error("putus")).mockRejectedValueOnce(new Error("putus")).mockResolvedValueOnce("baru");
  await useRender(load).reload();
  expect(await useRender(load).refresh()).toBe(false);
  expect(useRender(load)).toMatchObject({ data: "lama", error: null, stale: 1 });
  expect(await useRender(load).refresh()).toBe(false);
  expect(useRender(load).stale).toBe(2); // StaleNotice mengambil fokus lagi
  expect(await useRender(load).refresh()).toBe(true);
  expect(useRender(load)).toMatchObject({ data: "baru", stale: 0 });
});
