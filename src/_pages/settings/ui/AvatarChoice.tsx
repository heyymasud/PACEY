"use client";

import { refreshAccount, SEXES, useAccount } from "@/entities/athlete";
import { saveProgressChoice } from "@/entities/progress";
import { useT } from "@/shared/i18n";
import { ListSkeleton, LoadError, SavedChoice } from "@/shared/ui";

/** Pilihan avatar (FR-GAM-02). */
export function AvatarChoice({ onSaved }: { onSaved: () => void }) {
  const t = useT();
  const { account, error } = useAccount();
  if (!account && error) return <LoadError message={error} onRetry={() => void refreshAccount()} />;
  if (!account) return <ListSkeleton rows={2} />;
  return <SavedChoice legend={t("Avatar")} options={SEXES} value={account.gender} onSave={async (gender) => { await saveProgressChoice({ gender }); await refreshAccount(); onSaved(); }} />;
}
