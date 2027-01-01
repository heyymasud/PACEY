"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { useT } from "@/shared/i18n";

function Guide({ title, open, children }: { title: string; open: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group surface">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-card px-5 text-lg font-semibold focus-visible:-outline-offset-4"><span className="min-w-0 wrap-anywhere">{title}</span><ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <ol className="list-decimal space-y-1 px-5 pb-4 pl-10 text-base wrap-anywhere">{children}</ol>
    </details>
  );
}

/** Panduan Add to Home Screen (FR-ONB-13); panduan perangkat ini terbuka. */
export function InstallGuide() {
  const t = useT();
  const isIos = /iPhone|iPad/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  return (
    <div className="flex flex-col gap-4">
      <Guide title={t("iPhone (Safari)")} open={isIos || !isAndroid}>
        <li>{t("Ketuk tombol Bagikan (kotak dengan panah ke atas).")}</li>
        <li>{t("Pilih \"Tambah ke Layar Utama\".")}</li>
        <li>{t("Ketuk \"Tambah\", lalu buka PACEY dari ikonnya.")}</li>
      </Guide>
      <Guide title={t("Android (Chrome)")} open={isAndroid || !isIos}>
        <li>{t("Ketuk menu tiga titik di kanan atas.")}</li>
        <li>{t("Pilih \"Tambahkan ke layar utama\" atau \"Instal aplikasi\".")}</li>
        <li>{t("Buka PACEY dari ikonnya.")}</li>
      </Guide>
    </div>
  );
}
