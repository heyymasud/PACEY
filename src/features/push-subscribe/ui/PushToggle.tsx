"use client";

import { Bell, BellRing } from "lucide-react";
import { useId, useState } from "react";
import { useAction, useLoad } from "@/shared/lib";
import { Button, Panel } from "@/shared/ui";
import { disablePush, enablePush, type PushStatus, readPushStatus } from "../lib/push";
import { InstallGuide } from "./InstallGuide";
import { useT } from "@/shared/i18n";

const BLOCKED: Partial<Record<PushStatus, string>> = {
  ditolak: "Notifikasi diblokir untuk PACEY. Izinkan lewat pengaturan browser atau HP, lalu buka layar ini lagi.",
  tidak_didukung: "Browser ini belum mendukung notifikasi. Semua kabar tetap bisa kamu baca di menu Notifikasi.",
  belum_siap: "Notifikasi ke HP belum tersedia. Semua kabar tetap bisa kamu baca di menu Notifikasi.",
};

type PushToggleProps = {
  /** Layar yang sudah menampilkan panduan pasang tidak mengulangnya. */
  hasGuide?: boolean;
};

/** Notifikasi di perangkat ini (FR-NTF-01, EC-NTF-01). Izin baru diminta setelah tombolnya ditekan. */
export function PushToggle({ hasGuide = false }: PushToggleProps) {
  const t = useT();
  const { data: loaded, error, retry } = useLoad(readPushStatus);
  const [changed, setChanged] = useState<PushStatus | null>(null);
  const status = changed ?? loaded;
  const titleId = useId();
  const isOn = status === "aktif";
  const { pending, run } = useAction(async () => {
    if (isOn) {
      await disablePush();
      setChanged("mati");
      return t("Notifikasi mati di perangkat ini.");
    }
    const next = await enablePush();
    setChanged(next);
    if (next === "aktif") return t("Notifikasi aktif. Kami kirim satu notifikasi uji.");
  });

  if (!status) return error ? <p className="text-base text-muted">{t("Status notifikasi belum terbaca.")}{" "}<Button variant="teks" onClick={retry}>{t("Coba lagi")}</Button></p> : null;
  // Yang belum bisa dipakai di sini hanya catatan kecil di dasar, bukan kartu teratas.
  if (t(BLOCKED[status])) return <p className={`max-w-prose text-base text-muted ${hasGuide ? "" : "order-last"}`}>{t(BLOCKED[status])}</p>;
  if (status === "pasang") return (
    <div className="flex flex-col gap-4">
      <Panel title={t("Notifikasi di perangkat ini")}><p className="max-w-prose text-base">{t("Di iPhone, notifikasi hanya jalan kalau PACEY dibuka dari layar utama. Pasang dulu, lalu nyalakan dari menu Notifikasi di sana.")}</p></Panel>
      {!hasGuide && <InstallGuide />}
    </div>
  );
  const Icon = isOn ? BellRing : Bell;
  return (
    <button type="button" role="switch" aria-checked={isOn} aria-labelledby={titleId} aria-disabled={pending || undefined} onClick={pending ? undefined : () => run()} className="surface group flex min-h-18 w-full items-center gap-3.5 px-5 py-3 text-left transition-transform aria-disabled:cursor-wait motion-safe:active:translate-y-px">
      <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full ${isOn ? "accent-fill" : "well"}`}><Icon size={20} strokeWidth={2.2} /></span>
      <span className="min-w-0 flex-1 wrap-anywhere">
        <span id={titleId} className="block text-lg leading-tight font-bold">{t("Notifikasi di perangkat ini")}</span>
        <span className="mt-0.5 block text-sm text-muted">{pending ? (isOn ? t("Mematikan…") : t("Menyalakan…")) : isOn ? t("Aktif") : t("Dapat kabar begitu ulasan ride-mu siap.")}</span>
      </span>
      <span aria-hidden className={`relative h-8 w-14 shrink-0 rounded-full ${isOn ? "accent-fill" : "well !border-edge"}`}><span className={`key absolute top-1/2 left-1 size-6 -translate-y-1/2 rounded-full transition-[translate] motion-reduce:transition-none ${isOn ? "translate-x-5.5" : ""}`} /></span>
    </button>
  );
}
