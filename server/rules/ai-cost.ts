// Biaya AI per pengguna dari token yang tercatat (NFR-CST-01).
export type AiUsage = { userId: string | null; model: string; inputTokens: number | null; outputTokens: number | null };
/** Dolar per sejuta token, per nama model yang tercatat di ai_call. */
export type AiPrices = Record<string, { in: number; out: number }>;
export type AiCost = { totalUsd: number; users: number; overBudget: number; /** Model tanpa harga atau tanpa hitungan token: biayanya belum masuk total. */ uncounted: string[] };

const PER = 1_000_000;

export function sumAiCost(usage: AiUsage[], prices: AiPrices, budgetUsd: number): AiCost {
  const byUser = new Map<string | null, number>();
  const uncounted = new Set<string>();
  for (const { userId, model, inputTokens, outputTokens } of usage) {
    const price = prices[model];
    const isCounted = price !== undefined && inputTokens !== null && outputTokens !== null;
    if (!isCounted) uncounted.add(model);
    byUser.set(userId, (byUser.get(userId) ?? 0) + (isCounted ? (inputTokens * price.in + outputTokens * price.out) / PER : 0));
  }
  const known = [...byUser].filter(([userId]) => userId !== null); // null = akun yang sudah dihapus
  return { totalUsd: [...byUser.values()].reduce((sum, usd) => sum + usd, 0), users: known.length, overBudget: known.filter(([, usd]) => usd > budgetUsd).length, uncounted: [...uncounted].sort() };
}
