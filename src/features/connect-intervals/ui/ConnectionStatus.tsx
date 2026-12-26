"use client";

import { useState } from "react";
import { useSubmit } from "@/shared/lib";
import { Button, ConfirmAction, StatusBanner } from "@/shared/ui";
import { checkConnection, type ConnectionCheck, disconnectIntervals } from "../api/connection-api";
import { type T, useT } from "@/shared/i18n";

const formatDate = (t: T, iso: string) => new Intl.DateTimeFormat(t.locale, { dateStyle: "long" }).format(new Date(iso));

function lastRide(t: T, { lastActivityAt, deviceName }: ConnectionCheck): string {
  if (!lastActivityAt) return t("Belum ada aktivitas di intervals.icu. Pastikan perangkatmu sudah tersambung ke sana.");
  return t("Aktivitas terakhir: {date}{nilai}.", { date: formatDate(t, lastActivityAt), nilai: deviceName ? t(", dari {deviceName}", { deviceName }) : "" });
}

type ConnectionStatusProps = { onChanged: () => Promise<unknown>; onDisconnected: (isRevoked: boolean) => void };

/** Tombol "Cek koneksi": bukti bahwa data benar-benar terbaca (FR-ONB-03). Memutusnya: FR-DAT-08. */
export function ConnectionStatus({ onChanged, onDisconnected }: ConnectionStatusProps) {
  const t = useT();
  const [result, setResult] = useState<ConnectionCheck | null>(null);
  const { pending, submit, message } = useSubmit(async () => {
    const checked = await checkConnection();
    setResult(checked);
    if (checked.status !== "terhubung") await onChanged();
  });
  return (
    <div className="flex flex-col items-start gap-4">
      <StatusBanner tone="info" title={t("intervals.icu terhubung")}>{result ? lastRide(t, result) : t("Ride barumu akan masuk sendiri.")}</StatusBanner>
      {message && <StatusBanner tone="galat" title={t("Belum bisa dicek")}>{message}</StatusBanner>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={submit} pendingLabel={pending && t("Mengecek…")}>{t("Cek koneksi")}</Button>
        <ConfirmAction label={t("Putuskan koneksi")} title={t("Putuskan intervals.icu?")} confirmLabel={t("Putuskan")} pendingLabel={t("Memutuskan…")} onConfirm={async () => { onDisconnected((await disconnectIntervals()).revoked); await onChanged(); }}>
          <p>{t("Ride baru tidak masuk lagi. Data yang sudah ada tetap tersimpan.")}</p>
        </ConfirmAction>
      </div>
    </div>
  );
}
