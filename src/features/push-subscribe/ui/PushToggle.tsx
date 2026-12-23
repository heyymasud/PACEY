"use client";

import { useState } from "react";
import { useLoad, useSubmit } from "@/shared/lib";
import { Button, Panel } from "@/shared/ui";
import { disablePush, enablePush, type PushStatus, readPushStatus } from "../lib/push";
import { InstallGuide } from "./InstallGuide";

const BLOCKED: Partial<Record<PushStatus, string>> = {
  ditolak: "Notifikasi diblokir untuk PACEY. Izinkan lewat pengaturan browser atau HP, lalu buka layar ini lagi.",
  tidak_didukung: "Browser ini belum mendukung notifikasi. Semua kabar tetap bisa kamu baca di menu Notifikasi.",
  belum_siap: "Notifikasi ke HP belum tersedia. Semua kabar tetap bisa kamu baca di menu Notifikasi.",
};

type PushToggleProps = {
  /** `utama` hanya bila layarnya belum punya tombol oranye. */
  variant?: "utama" | "biasa";
  /** Layar yang sudah menampilkan panduan pasang tidak mengulangnya. */
  hasGuide?: boolean;
};

/** Notifikasi di perangkat ini (FR-NTF-01, EC-NTF-01). Izin baru diminta setelah tombolnya ditekan. */
export function PushToggle({ variant = "utama", hasGuide = false }: PushToggleProps) {
  const { data: loaded, error, retry } = useLoad(readPushStatus);
  const [changed, setChanged] = useState<PushStatus | null>(null);
  const status = changed ?? loaded;
  const enable = useSubmit(async () => setChanged(await enablePush()));
  const disable = useSubmit(async () => { await disablePush(); setChanged("mati"); });
  const message = enable.message ?? disable.message;

  if (!status) return error ? <p className="text-base text-muted">Status notifikasi belum terbaca. <Button variant="teks" onClick={retry}>Coba lagi</Button></p> : null;
  return (
    <div>
      <p role="status" className="sr-only">{changed === "aktif" ? "Notifikasi aktif. Kami kirim satu notifikasi uji." : changed === "mati" ? "Notifikasi mati di perangkat ini." : ""}</p>
      {status === "aktif" ? (
        <p className="flex flex-wrap items-center gap-x-3 text-base text-muted">Notifikasi aktif di perangkat ini.<Button variant="teks" onClick={disable.submit} pendingLabel={disable.pending && "Mematikan…"}>Matikan</Button></p>
      ) : (
        <Panel title="Notifikasi di perangkat ini">
          {status === "mati" && <><p className="mb-3 max-w-prose text-lg">Dapat kabar begitu analisa ride-mu siap.</p><Button variant={variant} onClick={enable.submit} pendingLabel={enable.pending && "Menyalakan…"}>Nyalakan notifikasi</Button></>}
          {status === "pasang" && <p className="max-w-prose text-lg">Di iPhone, notifikasi hanya jalan kalau PACEY dibuka dari layar utama. Pasang dulu, lalu nyalakan dari menu Notifikasi di sana.</p>}
          {BLOCKED[status] && <p className="max-w-prose text-lg">{BLOCKED[status]}</p>}
        </Panel>
      )}
      {status === "pasang" && !hasGuide && <div className="mt-4"><InstallGuide /></div>}
      {message && <p role="alert" className="mt-2 text-base text-danger">{message}</p>}
    </div>
  );
}
