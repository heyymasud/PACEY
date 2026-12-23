import { expect, test, vi } from "vitest";
import { createStockSaver } from "./stock-saver";

function setup(save: (ids: string[]) => Promise<unknown>) {
  const onStock = vi.fn();
  const onStatus = vi.fn();
  return { change: createStockSaver({ initial: ["1"], save, onStock, onStatus }), onStock, onStatus };
}

test("pilihan cepat berurutan: yang terlewati tidak dikirim, yang terakhir tersimpan", async () => {
  const save = vi.fn(() => Promise.resolve());
  const { change, onStatus } = setup(save);
  await Promise.all([change(["1", "2"]), change(["1", "2", "3"])]);
  expect(save.mock.calls).toEqual([[["1", "2", "3"]]]);
  expect(onStatus.mock.calls).toEqual([[{ text: "Tersimpan.", failed: false }]]);
});

test("gagal menyimpan: kembali ke stok terakhir yang tersimpan, dengan pesannya", async () => {
  const save = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Tidak bisa terhubung."));
  const { change, onStock, onStatus } = setup(save);
  await change(["1", "2"]);
  await change([]);
  expect(onStock).toHaveBeenLastCalledWith(["1", "2"]);
  expect(onStatus).toHaveBeenLastCalledWith({ text: "Tidak bisa terhubung.", failed: true });
});

test("gagal saat sudah ada pilihan lebih baru: pilihan baru tidak ditimpa", async () => {
  const save = vi.fn().mockImplementationOnce(async () => { void change(["3"]); throw new Error("x"); }).mockResolvedValueOnce(undefined);
  const { change, onStock, onStatus } = setup(save);
  await change(["2"]);
  await vi.waitFor(() => expect(onStatus).toHaveBeenCalledWith({ text: "Tersimpan.", failed: false }));
  expect(onStock.mock.calls).toEqual([[["2"]], [["3"]]]);
});

test("mengeluarkan item memakai pilihan terbaru dan melaporkan gagal", async () => {
  const save = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("x"));
  const { change } = setup(save);
  const without = (id: string) => change((latest) => latest.filter((other) => other !== id));
  void change(["1", "2"]);
  expect(await without("1")).toBe(true);
  expect(save.mock.calls).toEqual([[["2"]]]);
  expect(await without("2")).toBe(false);
});
