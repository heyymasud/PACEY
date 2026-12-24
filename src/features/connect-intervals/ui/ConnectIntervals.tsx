"use client";

import { Bike, KeyRound, UserPlus } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Connection } from "@/entities/athlete";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, LINK_CLASS, StatusBanner, TextField } from "@/shared/ui";
import { connectWithApiKey, OAUTH_START_PATH } from "../api/connection-api";
import { ConnectionStatus } from "./ConnectionStatus";

function Step({ icon: Icon, title, children }: { icon: typeof Bike; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3 border-rule px-4 py-3 not-first:border-t">
      <Icon aria-hidden size={24} className="mt-0.5 shrink-0" />
      <div className="min-w-0 wrap-anywhere">
        <p className="text-lg leading-tight font-semibold">{title}</p>
        <div className="mt-1 text-base">{children}</div>
      </div>
    </li>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={`${LINK_CLASS} font-medium`}>{children}</a>;
}

function ApiKeyForm({ onChanged }: { onChanged: () => Promise<unknown> }) {
  const [athleteId, setAthleteId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    await connectWithApiKey(athleteId, apiKey);
    await onChanged();
  });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <TextField label="ID atlet" placeholder="i12345" value={athleteId} onChange={(e) => setAthleteId(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} error={fieldError("athleteId") && "Isi ID atlet, contohnya i12345."} />
        <TextField label="API key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" error={fieldError("apiKey") && "Isi API key."} help="Disimpan terenkripsi." />
      </div>
      {message && <StatusBanner tone="galat" title="Belum terhubung">{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && "Menghubungkan…"}>Hubungkan</Button>
    </form>
  );
}

/** Panduan menghubungkan intervals.icu. OAuth bila sudah aktif; selama belum, API key pribadi (BR-DAT-01). */
export function ConnectIntervals({ connection, onChanged }: { connection: Connection; onChanged: () => Promise<unknown> }) {
  if (connection.status === "terhubung") return <ConnectionStatus onChanged={onChanged} />;
  return (
    <div className="flex flex-col gap-6">
      {connection.status === "terputus" && <StatusBanner tone="perhatian" title="Koneksi terputus">Hubungkan lagi supaya ride baru masuk. Data lamamu tetap ada.</StatusBanner>}
      <ol className="border border-rule bg-field">
        <Step icon={UserPlus} title="Buat akun intervals.icu">
          Gratis. Lewati bila sudah punya. <External href={EXTERNAL_URLS.intervals}>Buka intervals.icu</External>
        </Step>
        <Step icon={Bike} title="Sambungkan perangkatmu di sana">
          Di pengaturannya, hubungkan aplikasi jam atau bike computer-mu supaya ride terkirim otomatis. <External href={EXTERNAL_URLS.intervalsSettings}>Buka pengaturan</External>
        </Step>
        <Step icon={KeyRound} title="Izinkan PACEY membaca">
          {connection.oauthAvailable ? "Kamu akan diminta menyetujui izin di halaman intervals.icu." : "Salin ID atlet dan API key dari bagian Developer Settings di halaman pengaturan itu, lalu tempel di bawah."}
        </Step>
      </ol>
      {connection.oauthAvailable ? (
        <a href={OAUTH_START_PATH} className="flex min-h-14 items-center justify-center bg-accent px-4 py-2 text-center font-data text-2xl font-bold tracking-wide text-on-accent uppercase hover:underline">Hubungkan</a>
      ) : (
        <ApiKeyForm onChanged={onChanged} />
      )}
    </div>
  );
}
