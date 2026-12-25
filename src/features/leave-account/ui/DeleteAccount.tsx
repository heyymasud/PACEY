"use client";

import { useState } from "react";
import { DELETED_LOGIN_PATH } from "@/shared/config";
import { ConfirmAction, TextField } from "@/shared/ui";
import { CONFIRM_WORD, deleteAccount } from "../api/delete-account";

/** Hapus akun sendiri (FR-ADM-03, BR-ADM-03). Tidak bisa dibatalkan, jadi katanya harus diketik. */
export function DeleteAccount({ beforeLeave }: { beforeLeave: () => Promise<unknown> }) {
  const [typed, setTyped] = useState("");
  async function confirm() {
    if (typed.trim() !== CONFIRM_WORD) throw new Error(`Ketik ${CONFIRM_WORD} dengan huruf besar untuk melanjutkan.`);
    await deleteAccount();
    await beforeLeave().catch(() => { /* akunnya sudah terhapus */ });
    window.location.replace(DELETED_LOGIN_PATH);
  }
  return (
    <ConfirmAction label="Hapus akun" confirmLabel="Hapus akun saya" pendingLabel="Menghapus…" variant="bahaya" onConfirm={confirm}>
      <p>Semua datamu dihapus: ride, program, obrolan, dan ingatan coach. Tidak bisa dibatalkan.</p>
      <p>Kamu langsung keluar dan tidak bisa masuk lagi. Penghapusan selesai paling lama 30 hari.</p>
      <TextField label={`Ketik ${CONFIRM_WORD} untuk melanjutkan`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
    </ConfirmAction>
  );
}
