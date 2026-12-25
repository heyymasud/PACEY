"use client";

import { Bike, KeyRound, UserPlus } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Connection } from "@/entities/athlete";
import { EXTERNAL_URLS } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, INLINE_LINK_CLASS, StatusBanner, TextField } from "@/shared/ui";
import { connectWithApiKey } from "../api/connection-api";
import { ConnectLink } from "./ConnectLink";
import { ConnectionStatus } from "./ConnectionStatus";
import { useT } from "@/shared/i18n";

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
  const t = useT();
  const [athleteId, setAthleteId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    await connectWithApiKey(athleteId, apiKey);
    await onChanged();
  });
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <TextField label={t("ID atlet")} placeholder="i12345" value={athleteId} onChange={(e) => setAthleteId(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} error={fieldError("athleteId") && t("Isi ID atlet, contohnya i12345.")} />
        <TextField label={t("API key")} type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" error={fieldError("apiKey") && t("Isi API key.")} help={t("Disimpan terenkripsi.")} />
      </div>
      {message && <StatusBanner tone="galat" title={t("Belum terhubung")}>{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && t("Menghubungkan…")}>{t("Hubungkan")}</Button>
    </form>
  );
}

/** Panduan menghubungkan intervals.icu. Lewat OAuth; API key hanya untuk admin selama OAuth belum dipasang (BR-DAT-01). */
export function ConnectIntervals({ connection, onChanged }: { connection: Connection; onChanged: () => Promise<unknown> }) {
  const t = useT();
  /** null = belum diputus dari sini. */
  const [isRevoked, setIsRevoked] = useState<boolean | null>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  // Tombol yang memutusnya ikut hilang: fokus pindah ke panduan ini.
  useEffect(() => { if (isRevoked !== null && connection.status !== "terhubung") guideRef.current?.focus(); }, [isRevoked, connection.status]);
  if (connection.status === "terhubung") return <ConnectionStatus onChanged={onChanged} onDisconnected={setIsRevoked} />;
  const isAvailable = connection.oauthAvailable || connection.apiKeyAllowed;
  return (
    <div ref={guideRef} tabIndex={-1} className="flex flex-col gap-6 outline-none">
      {isRevoked && <StatusBanner tone="info" title={t("Koneksi diputus")}>{t("Data yang sudah ada tetap tersimpan.")}</StatusBanner>}
      {connection.status === "terputus" && <StatusBanner tone="perhatian" title={t("Koneksi terputus")}>{t("Hubungkan lagi supaya ride baru masuk. Data lamamu tetap ada.")}</StatusBanner>}
      {isRevoked === false && <StatusBanner tone="perhatian" title={t("Izin belum tercabut")}>{t("Koneksi di PACEY sudah putus, tetapi izin di intervals.icu belum tercabut. Cabut sendiri di")}{" "}<External href={EXTERNAL_URLS.intervalsSettings}>{t("pengaturan intervals.icu")}</External>.</StatusBanner>}
      <ol className="well rounded-control">
        <Step icon={UserPlus} title={t("Buat akun intervals.icu")}>
          {t("Gratis. Lewati bila sudah punya.")}{" "}<External href={EXTERNAL_URLS.intervals}>{t("Buka intervals.icu")}</External>
        </Step>
        <Step icon={Bike} title={t("Sambungkan perangkatmu di sana")}>
          {t("Di pengaturannya, hubungkan aplikasi jam atau bike computer-mu supaya ride terkirim otomatis.")}{" "}<External href={EXTERNAL_URLS.intervalsSettings}>{t("Buka pengaturan")}</External>
        </Step>
        <Step icon={KeyRound} title={t("Izinkan PACEY membaca dan mengunggah")}>
          {connection.oauthAvailable || !connection.apiKeyAllowed ? t("Kamu akan diminta menyetujui izin di halaman intervals.icu.") : t("Salin ID atlet dan API key dari bagian Developer Settings di halaman pengaturan itu, lalu tempel di bawah.")}
        </Step>
      </ol>
      {!isAvailable && <StatusBanner tone="info" title={t("Koneksi belum tersedia")}>{t("Coba lagi nanti.")}</StatusBanner>}
      {connection.oauthAvailable && <ConnectLink>{t("Hubungkan")}</ConnectLink>}
      {!connection.oauthAvailable && connection.apiKeyAllowed && <ApiKeyForm onChanged={onChanged} />}
    </div>
  );
}
