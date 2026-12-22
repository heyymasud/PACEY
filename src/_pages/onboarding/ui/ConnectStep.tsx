"use client";

import { useSearchParams } from "next/navigation";
import type { Connection } from "@/entities/athlete";
import { ConnectIntervals } from "@/features/connect-intervals";
import { Button, FormActions, StatusBanner } from "@/shared/ui";
import type { SubmitState } from "./submit-state";

type ConnectStepProps = SubmitState & { connection: Connection; onChanged: () => Promise<unknown> };

export function ConnectStep({ connection, onChanged, pending, submit, message }: ConnectStepProps) {
  const oauthFailed = useSearchParams().get("koneksi") === "gagal"; // dari callback OAuth
  const connected = connection.status === "terhubung";
  return (
    <div className="flex flex-col gap-6">
      {oauthFailed && !connected && <StatusBanner tone="galat" title="Belum terhubung">Izin dari intervals.icu tidak selesai. Coba lagi, atau lewati dulu.</StatusBanner>}
      <ConnectIntervals connection={connection} onChanged={onChanged} />
      <form onSubmit={submit} className="flex flex-col gap-3">
        {connected ? <FormActions submitLabel="Lanjut" pending={pending} message={message} /> : (
          <>
            {message && <StatusBanner tone="galat" title="Belum tersimpan">{message}</StatusBanner>}
            <Button type="submit" pendingLabel={pending && "Menyimpan…"}>Lewati dulu</Button>
            <p className="text-base text-muted">Tanpa koneksi, ride-mu belum bisa dinilai. Kamu bisa menghubungkannya nanti di Pengaturan.</p>
          </>
        )}
      </form>
    </div>
  );
}
