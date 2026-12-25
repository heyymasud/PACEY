"use client";

import { useSearchParams } from "next/navigation";
import type { Connection } from "@/entities/athlete";
import { ConnectIntervals } from "@/features/connect-intervals";
import { Button, FormActions, StatusBanner } from "@/shared/ui";
import type { SubmitState } from "./submit-state";
import { useT } from "@/shared/i18n";

type ConnectStepProps = SubmitState & { connection: Connection; onChanged: () => Promise<unknown> };

export function ConnectStep({ connection, onChanged, pending, submit, message }: ConnectStepProps) {
  const t = useT();
  const oauthFailed = useSearchParams().get("koneksi") === "gagal"; // dari callback OAuth
  const connected = connection.status === "terhubung";
  return (
    <div className="flex flex-col gap-6">
      {oauthFailed && !connected && <StatusBanner tone="galat" title={t("Belum terhubung")}>{t("Izin dari intervals.icu tidak selesai. Coba lagi, atau lewati dulu.")}</StatusBanner>}
      <ConnectIntervals connection={connection} onChanged={onChanged} />
      <form onSubmit={submit} className="flex flex-col gap-3">
        {connected ? <FormActions submitLabel={t("Lanjut")} pending={pending} message={message} /> : (
          <>
            {message && <StatusBanner tone="galat" title={t("Belum tersimpan")}>{message}</StatusBanner>}
            <Button type="submit" pendingLabel={pending && t("Menyimpan…")}>{t("Lewati dulu")}</Button>
            <p className="text-base text-muted">{t("Tanpa koneksi, ride-mu belum bisa dinilai. Kamu bisa menghubungkannya nanti di Pengaturan.")}</p>
          </>
        )}
      </form>
    </div>
  );
}
