"use client";

import type { Today } from "@/entities/training-day";
import { EXTERNAL_URLS } from "@/shared/config";
import { Button, LINK_CLASS } from "@/shared/ui";
import { useSync } from "../model/use-sync";
import { type T, useT } from "@/shared/i18n";

const SYNC_TEXTS = {
  diam: "",
  menunggu: "Data terbaru sedang diambil. Layar ini diperbarui sendiri.",
  selesai: "Layar sudah diperbarui.",
  gagal: "Layar belum bisa diperbarui. Muat ulang halaman.",
} as const;

const formatTime = (t: T, iso: string) => new Date(iso).toLocaleString(t.locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type SyncFooterProps = Pick<Today, "connection" | "lastSyncAt"> & { onSynced: () => Promise<unknown> };

export function SyncFooter({ connection, lastSyncAt, onSynced }: SyncFooterProps) {
  const t = useT();
  const { pending, submit, message, phase } = useSync(onSynced);
  return (
    <footer className="flex flex-col items-start gap-2 text-base">
      {connection === "terhubung" && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <p className="text-muted">{lastSyncAt ? t("Disinkronkan {time}", { time: formatTime(t, lastSyncAt) }) : t("Belum pernah disinkronkan")}</p>
          <Button onClick={submit} pendingLabel={pending && t("Meminta…")}>{t("Sinkronkan sekarang")}</Button>
        </div>
      )}
      <p role="status">{message ?? t(SYNC_TEXTS[phase])}</p>
      <a href={EXTERNAL_URLS.intervals} target="_blank" rel="noreferrer" className={LINK_CLASS}>{t("Buka intervals.icu untuk data lengkap")}</a>
    </footer>
  );
}
