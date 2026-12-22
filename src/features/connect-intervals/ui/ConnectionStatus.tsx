"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, StatusBanner } from "@/shared/ui";
import { checkConnection, type ConnectionCheck } from "../api/connection-api";

const formatDate = (iso: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));

function lastRide({ lastActivityAt, deviceName }: ConnectionCheck): string {
  if (!lastActivityAt) return "Belum ada aktivitas di intervals.icu. Pastikan perangkatmu sudah tersambung ke sana.";
  return `Aktivitas terakhir: ${formatDate(lastActivityAt)}${deviceName ? `, dari ${deviceName}` : ""}.`;
}

/** Tombol "Cek koneksi": bukti bahwa data benar-benar terbaca (FR-ONB-03). */
export function ConnectionStatus({ onChanged }: { onChanged: () => Promise<unknown> }) {
  const [result, setResult] = useState<ConnectionCheck | null>(null);
  const { pending, submit, message } = useSubmit(async () => {
    const checked = await checkConnection();
    setResult(checked);
    if (checked.status !== "terhubung") await onChanged();
  });
  return (
    <div className="flex flex-col items-start gap-4">
      <StatusBanner tone="info" title="intervals.icu terhubung">{result ? lastRide(result) : "Ride barumu akan masuk sendiri."}</StatusBanner>
      {message && <StatusBanner tone="galat" title="Belum bisa dicek">{message}</StatusBanner>}
      <Button onClick={submit} pendingLabel={pending && "Mengecek…"}>Cek koneksi</Button>
    </div>
  );
}
