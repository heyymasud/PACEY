"use client";

import { Bike, KeyRound, UserPlus } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Connection } from "@/entities/athlete";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, INLINE_LINK_CLASS, StatusBanner, TextField } from "@/shared/ui";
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
  return <a href={href} target="_blank" rel="noreferrer" className={`${INLINE_LINK_CLASS} font-medium`}>{children}</a>;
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

/** Panduan menghubungkan intervals.icu. Lewat OAuth; API key hanya untuk admin selama OAuth belum dipasang (BR-DAT-01). */
export function ConnectIntervals({ connection, onChanged }: { connection: Connection; onChanged: () => Promise<unknown> }) {
  /** null = belum diputus dari sini. */
  const [isRevoked, setIsRevoked] = useState<boolean | null>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  // Tombol yang memutusnya ikut hilang: fokus pindah ke panduan ini.
  useEffect(() => { if (isRevoked !== null && connection.status !== "terhubung") guideRef.current?.focus(); }, [isRevoked, connection.status]);
  if (connection.status === "terhubung") return <ConnectionStatus onChanged={onChanged} onDisconnected={setIsRevoked} />;
  const isAvailable = connection.oauthAvailable || connection.apiKeyAllowed;
  return (
    <div ref={guideRef} tabIndex={-1} className="flex flex-col gap-6 outline-none">
      {isRevoked && <StatusBanner tone="info" title="Koneksi diputus">Data yang sudah ada tetap tersimpan.</StatusBanner>}
      {connection.status === "terputus" && <StatusBanner tone="perhatian" title="Koneksi terputus">Hubungkan lagi supaya ride baru masuk. Data lamamu tetap ada.</StatusBanner>}
      {isRevoked === false && <StatusBanner tone="perhatian" title="Izin belum tercabut">Koneksi di PACEY sudah putus, tetapi izin di intervals.icu belum tercabut. Cabut sendiri di <External href={EXTERNAL_URLS.intervalsSettings}>pengaturan intervals.icu</External>.</StatusBanner>}
      <ol className="well rounded-control">
        <Step icon={UserPlus} title="Buat akun intervals.icu">
          Gratis. Lewati bila sudah punya. <External href={EXTERNAL_URLS.intervals}>Buka intervals.icu</External>
        </Step>
        <Step icon={Bike} title="Sambungkan perangkatmu di sana">
          Di pengaturannya, hubungkan aplikasi jam atau bike computer-mu supaya ride terkirim otomatis. <External href={EXTERNAL_URLS.intervalsSettings}>Buka pengaturan</External>
        </Step>
        <Step icon={KeyRound} title="Izinkan PACEY membaca">
          {connection.oauthAvailable || !connection.apiKeyAllowed ? "Kamu akan diminta menyetujui izin di halaman intervals.icu." : "Salin ID atlet dan API key dari bagian Developer Settings di halaman pengaturan itu, lalu tempel di bawah."}
        </Step>
      </ol>
      {!isAvailable && <StatusBanner tone="info" title="Koneksi belum tersedia">Coba lagi nanti.</StatusBanner>}
      {connection.oauthAvailable && (
        <a href={OAUTH_START_PATH} className="accent-fill flex min-h-14 items-center justify-center rounded-full px-6 py-2 text-center text-lg font-bold hover:underline">Hubungkan</a>
      )}
      {!connection.oauthAvailable && connection.apiKeyAllowed && <ApiKeyForm onChanged={onChanged} />}
    </div>
  );
}
