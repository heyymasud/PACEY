"use client";

import { useEffect, useRef } from "react";
import { useSubmit } from "@/shared/lib";
import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";
import { useT } from "../i18n";

/** Simpan berhasil, hanya muat ulangnya yang gagal. Mengambil fokus tiap kali gagal, karena bisa muncul jauh dari tombol yang diketuk. */
export function StaleNotice({ failures, onRefresh }: { failures: number; onRefresh: () => Promise<boolean> }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), [failures]);
  const { pending, submit, message } = useSubmit(async () => {
    const main = ref.current?.closest("main"); // pemberitahuan ini hilang setelah berhasil: fokus ke isi layar
    if (!(await onRefresh())) throw new Error(t("Masih belum bisa dimuat. Periksa koneksimu, lalu coba lagi."));
    main?.focus();
  });
  return (
    <div ref={ref} tabIndex={-1} role="status" className="outline-none">
      <StatusBanner tone="perhatian" title={t("Sudah tersimpan")} action={<Button onClick={submit} pendingLabel={pending && t("Memuat…")}>{t("Muat ulang")}</Button>}>
        {message ?? t("Layar ini belum menampilkan perubahanmu karena datanya gagal dimuat ulang.")}
      </StatusBanner>
    </div>
  );
}
