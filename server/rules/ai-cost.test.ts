import { expect, test } from "vitest";
import { sumAiCost } from "./ai-cost";

const PRICES = { murah: { in: 1, out: 4 } };
const call = (userId: string | null, model = "murah", inputTokens: number | null = 1_000_000, outputTokens: number | null = 500_000) => ({ userId, model, inputTokens, outputTokens });

test("biaya = token masuk dan keluar dikali harganya, dijumlah per pengguna, dibanding anggaran", () => {
  expect(sumAiCost([call("a"), call("a"), call("b")], PRICES, 3)).toEqual({ totalUsd: 9, users: 2, overBudget: 1, uncounted: [] });
});

test("tepat di anggaran belum lewat", () => {
  expect(sumAiCost([call("a")], PRICES, 3).overBudget).toBe(0);
});

test("model tanpa harga atau tanpa hitungan token disebut, bukan dianggap gratis", () => {
  expect(sumAiCost([call("a", "baru"), call("a", "murah", null, null)], PRICES, 3)).toEqual({ totalUsd: 0, users: 1, overBudget: 0, uncounted: ["baru", "murah"] });
});

test("akun yang sudah dihapus masuk total, tetapi tidak dihitung sebagai pengguna", () => {
  expect(sumAiCost([call(null)], PRICES, 1)).toMatchObject({ totalUsd: 3, users: 0, overBudget: 0 });
});
