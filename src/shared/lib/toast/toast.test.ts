import { expect, test, vi } from "vitest";
import { dismissToast, readToast, showToast, subscribeToast } from "./toast";

test("toast baru menggantikan yang lama, dan penutup toast lama tidak menutup yang baru", () => {
  const notify = vi.fn();
  const stop = subscribeToast(notify);
  showToast("Jadwal tersimpan.");
  const old = readToast()!;
  expect(old).toMatchObject({ text: "Jadwal tersimpan.", tone: "berhasil" });
  showToast("Belum tersambung.", { tone: "gagal" });
  dismissToast(old.id);
  expect(readToast()).toMatchObject({ text: "Belum tersambung.", tone: "gagal" });
  dismissToast();
  expect(readToast()).toBeNull();
  expect(notify).toHaveBeenCalledTimes(3);
  stop();
  showToast("Lagi.");
  expect(notify).toHaveBeenCalledTimes(3);
});
