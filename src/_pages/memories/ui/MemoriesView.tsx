"use client";

import { NotebookPen } from "lucide-react";
import { ROUTES } from "@/shared/config";
import { showToast, useLoad } from "@/shared/lib";
import { ButtonLink, EmptyState, ListSkeleton, LoadError, Panel, StaleNotice } from "@/shared/ui";
import { fetchMemories } from "../api/memory-api";
import { MemoryList } from "./MemoryList";
import { useT } from "@/shared/i18n";

export function MemoriesView() {
  const t = useT();
  const { data, error, stale, refresh, retry } = useLoad(fetchMemories);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton />;
  async function finish(message: string) {
    showToast(message);
    if (await refresh()) document.querySelector("h1")?.focus(); // barisnya berubah atau hilang
  }
  return (
    <div className="flex flex-col gap-6">
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      {data.memories.length === 0
        ? <Panel><EmptyState icon={NotebookPen} title={t("Belum ada yang diingat")} action={<ButtonLink href={ROUTES.chat}>{t("Ngobrol dengan coach")}</ButtonLink>}>{t("Coach menyimpan hal penting dari obrolan, misalnya cedera atau hari yang tidak bisa.")}</EmptyState></Panel>
        : <MemoryList memories={data.memories} onChanged={finish} />}
    </div>
  );
}
