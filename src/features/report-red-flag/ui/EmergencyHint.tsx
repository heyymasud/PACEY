"use client";

import { EmergencyNumbers } from "./EmergencyNumbers";
import { useT } from "@/shared/i18n";

/** Nomor darurat sebelum laporan terkirim, supaya tetap ada saat koneksi gagal. */
export function EmergencyHint() {
  const t = useT();
  return (
    <div className="w-full">
      <p className="mb-3 max-w-prose text-lg font-semibold">{t("Kalau berat atau memburuk, telepon sekarang.")}</p>
      <EmergencyNumbers compact />
    </div>
  );
}
