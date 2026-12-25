"use client";

import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, StatusBanner } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** `beforeLeave`: melepas notifikasi perangkat ini; gagalnya tidak boleh menahan keluar. */
export function SignOut({ beforeLeave }: { beforeLeave: () => Promise<unknown> }) {
  const t = useT();
  const { pending, submit, message } = useSubmit(async () => {
    await beforeLeave().catch(() => { /* tidak boleh menahan keluar */ });
    const { error } = await authClient.signOut();
    if (error) throw new Error(t("Belum bisa keluar. Periksa koneksi lalu coba lagi."));
    window.location.replace(ROUTES.login); // dokumen baru: cache halaman akun ini tidak boleh terbawa ke akun berikutnya
  });
  return (
    <>
      {message && <StatusBanner tone="galat" title={t("Belum keluar")}>{message}</StatusBanner>}
      <Button onClick={submit} pendingLabel={pending && t("Keluar…")}>{t("Keluar")}</Button>
    </>
  );
}
