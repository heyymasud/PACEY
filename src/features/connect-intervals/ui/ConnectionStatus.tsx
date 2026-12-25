"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ConfirmAction, StatusBanner } from "@/shared/ui";
import { checkConnection, type ConnectionCheck, disconnectIntervals } from "../api/connection-api";

const formatDate = (iso: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));

function lastRide({ lastActivityAt, deviceName }: ConnectionCheck): string {
  if (!lastActivityAt) return "Belum ada aktivitas di intervals.icu. Pastikan perangkatmu sudah tersambung ke sana.";
  return `Aktivitas terakhir: ${formatDate(lastActivityAt)}${deviceName ? `, dari ${deviceName}` : ""}.`;
}

type ConnectionStatusProps = { onChanged: () => Promise<unknown>; onDisconnected: (isRevoked: boolean) => void };

/** Tombol "Cek koneksi": bukti bahwa data benar-benar terbaca (FR-ONB-03). Memutusnya: FR-DAT-08. */
export function ConnectionStatus({ onChanged, onDisconnected }: ConnectionStatusProps) {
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
      <ConfirmAction label="Putuskan koneksi" confirmLabel="Putuskan" pendingLabel="Memutuskan…" onConfirm={async () => { onDisconnected((await disconnectIntervals()).revoked); await onChanged(); }}>
        <p>Ride baru tidak masuk lagi. Data yang sudah ada tetap tersimpan.</p>
      </ConfirmAction>
    </div>
  );
}
