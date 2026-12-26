import { beforeEach, expect, test, vi } from "vitest";
import type { Account } from "./types";

const { fetchAccount } = vi.hoisted(() => ({ fetchAccount: vi.fn<() => Promise<Account>>() }));
vi.mock("../api/athlete-api", () => ({ fetchAccount }));

const named = (name: string): Account => ({ name, email: "a@uji.local", tier: 1, gender: "pria" });
const load = () => import("./use-account");
beforeEach(() => { vi.resetModules(); fetchAccount.mockReset(); });

test("layar kedua ikut permintaan yang sedang berjalan", async () => {
  const { loadAccount, readAccount } = await load();
  fetchAccount.mockResolvedValue(named("Rani"));
  await Promise.all([loadAccount(), loadAccount()]);
  expect(fetchAccount).toHaveBeenCalledOnce();
  expect(readAccount()).toEqual({ account: named("Rani"), error: null });
});

test("setelah menyimpan: permintaan baru, dan jawaban lama yang datang belakangan diabaikan", async () => {
  const { loadAccount, readAccount, refreshAccount } = await load();
  let answerOld = (_: Account) => {};
  fetchAccount.mockReturnValueOnce(new Promise((resolve) => { answerOld = resolve; })).mockResolvedValueOnce(named("Baru"));
  const old = loadAccount();
  await refreshAccount();
  answerOld(named("Lama"));
  await old;
  expect(readAccount().account?.name).toBe("Baru");
});

test("gagal: data lama tetap ada bersama pesannya, dan bisa dicoba lagi", async () => {
  const { loadAccount, readAccount, refreshAccount } = await load();
  fetchAccount.mockResolvedValueOnce(named("Rani")).mockRejectedValueOnce(new Error("putus")).mockResolvedValueOnce(named("Rani P"));
  await loadAccount();
  await refreshAccount();
  expect(readAccount()).toEqual({ account: named("Rani"), error: "putus" });
  await loadAccount();
  expect(readAccount()).toEqual({ account: named("Rani P"), error: null });
});
