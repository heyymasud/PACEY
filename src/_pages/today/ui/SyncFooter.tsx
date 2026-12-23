"use client";

import { useEffect, useState } from "react";
import type { Today } from "@/entities/training-day";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, LINK_CLASS } from "@/shared/ui";
import { requestSync } from "../api/actions";

/** Worker biasanya selesai mengambil data dalam beberapa detik. */
const RELOAD_AFTER_MS = 8_000;

const formatTime = (iso: string) => new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type SyncFooterProps = Pick<Today, "connection" | "lastSyncAt"> & { onSynced: () => Promise<unknown> };

export function SyncFooter({ connection, lastSyncAt, onSynced }: SyncFooterProps) {
  const [requests, setRequests] = useState(0);
  const [status, setStatus] = useState("");
  const { pending, submit, message } = useSubmit(async () => {
    await requestSync();
    setStatus("Data terbaru sedang diambil. Layar ini diperbarui sendiri.");
    setRequests((n) => n + 1);
  });
  useEffect(() => {
    if (requests === 0) return;
    const timer = setTimeout(() => onSynced().then(() => setStatus("Layar sudah diperbarui."), () => setStatus("Layar belum bisa diperbarui. Muat ulang halaman.")), RELOAD_AFTER_MS);
    return () => clearTimeout(timer);
  }, [requests, onSynced]);

  return (
    <footer className="flex flex-col items-start gap-2 text-base">
      {connection === "terhubung" && (
        <>
          <p className="text-muted">{lastSyncAt ? `Terakhir sinkron ${formatTime(lastSyncAt)}` : "Belum pernah sinkron"}</p>
          <Button onClick={submit} pendingLabel={pending && "Meminta…"}>Sync sekarang</Button>
        </>
      )}
      <p role="status">{message ?? status}</p>
      <a href={EXTERNAL_URLS.intervals} target="_blank" rel="noreferrer" className={LINK_CLASS}>Buka intervals.icu untuk analisa lengkap</a>
    </footer>
  );
}
