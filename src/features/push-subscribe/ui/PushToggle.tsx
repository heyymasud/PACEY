"use client";

import { useState } from "react";
import { useLoad, useSubmit } from "@/shared/lib";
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
  const enable = useSubmit(async () => setChanged(await enablePush()));
  const disable = useSubmit(async () => { await disablePush(); setChanged("mati"); });
  const message = enable.message ?? disable.message;

  if (!status) return error ? <p className="text-base text-muted">{t("Status notifikasi belum terbaca.")}{" "}<Button variant="teks" onClick={retry}>{t("Coba lagi")}</Button></p> : null;
  return (
    <div>
      <p role="status" className="sr-only">{changed === "aktif" ? t("Notifikasi aktif. Kami kirim satu notifikasi uji.") : changed === "mati" ? t("Notifikasi mati di perangkat ini.") : ""}</p>
      {status === "aktif" ? (
        <p className="flex flex-wrap items-center gap-x-3 text-base text-muted">{t("Notifikasi aktif di perangkat ini.")}<Button variant="teks" onClick={disable.submit} pendingLabel={disable.pending && t("Mematikan…")}>{t("Matikan")}</Button></p>
      ) : (
        <Panel title={t("Notifikasi di perangkat ini")}>
          {status === "mati" && <><p className="mb-3 max-w-prose text-lg">{t("Dapat kabar begitu ulasan ride-mu siap.")}</p><Button onClick={enable.submit} pendingLabel={enable.pending && t("Menyalakan…")}>{t("Nyalakan notifikasi")}</Button></>}
          {status === "pasang" && <p className="max-w-prose text-lg">{t("Di iPhone, notifikasi hanya jalan kalau PACEY dibuka dari layar utama. Pasang dulu, lalu nyalakan dari menu Notifikasi di sana.")}</p>}
          {t(BLOCKED[status]) && <p className="max-w-prose text-lg">{t(BLOCKED[status])}</p>}
        </Panel>
      )}
      {status === "pasang" && !hasGuide && <div className="mt-4"><InstallGuide /></div>}
      {message && <p role="alert" className="mt-2 text-base text-danger">{message}</p>}
    </div>
  );
}
