"use client";

import { useState } from "react";
import { DELETED_LOGIN_PATH } from "@/shared/config";
import { ConfirmAction, TextField } from "@/shared/ui";
import { CONFIRM_WORD, deleteAccount } from "../api/delete-account";
import { useT } from "@/shared/i18n";

/** Hapus akun sendiri (FR-ADM-03, BR-ADM-03). Tidak bisa dibatalkan, jadi katanya harus diketik. */
export function DeleteAccount({ beforeLeave }: { beforeLeave: () => Promise<unknown> }) {
  const t = useT();
  const [typed, setTyped] = useState("");
  async function confirm() {
    if (typed.trim() !== CONFIRM_WORD) throw new Error(t("Ketik {CONFIRMWORD} dengan huruf besar untuk melanjutkan.", { CONFIRMWORD: CONFIRM_WORD }));
    await deleteAccount();
    await beforeLeave().catch(() => { /* akunnya sudah terhapus */ });
    window.location.replace(DELETED_LOGIN_PATH);
  }
  return (
    <ConfirmAction label={t("Hapus akun")} confirmLabel={t("Hapus akun saya")} pendingLabel={t("Menghapus…")} variant="bahaya" onConfirm={confirm}>
      <p>{t("Semua datamu dihapus: ride, program, obrolan, dan ingatan coach. Tidak bisa dibatalkan.")}</p>
      <p>{t("Kamu langsung keluar dan tidak bisa masuk lagi. Penghapusan selesai paling lama 30 hari.")}</p>
      <TextField label={t("Ketik {CONFIRMWORD} untuk melanjutkan", { CONFIRMWORD: CONFIRM_WORD })} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
    </ConfirmAction>
  );
}
