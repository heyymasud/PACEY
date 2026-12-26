"use client";

import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { ConfirmDialog } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** `beforeLeave`: melepas notifikasi perangkat ini; gagalnya tidak boleh menahan keluar. */
export function SignOutDialog({ open, onClose, beforeLeave }: { open: boolean; onClose: () => void; beforeLeave: () => Promise<unknown> }) {
  const t = useT();
  async function leave() {
    await beforeLeave().catch(() => { /* tidak boleh menahan keluar */ });
    const isSignedOut = await authClient.signOut().then(({ error }) => !error, () => false); // jaringan putus melempar galat bawaan browser
    if (!isSignedOut) throw new Error(t("Belum bisa keluar. Periksa koneksi lalu coba lagi."));
    window.location.replace(ROUTES.login); // dokumen baru: cache halaman akun ini tidak boleh terbawa ke akun berikutnya
  }
  return (
    <ConfirmDialog open={open} onClose={onClose} onConfirm={leave} title={t("Keluar dari PACEY?")} confirmLabel={t("Keluar")} pendingLabel={t("Keluar…")}>
      <p>{t("Notifikasi di perangkat ini ikut berhenti. Datamu tetap tersimpan.")}</p>
    </ConfirmDialog>
  );
}
