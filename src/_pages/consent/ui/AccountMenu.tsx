"use client";

import { CircleUserRound, LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { LanguageToggle } from "@/features/choose-language";
import { DeleteAccountDialog, SignOutDialog } from "@/features/leave-account";
import { disablePush } from "@/features/push-subscribe";
import { useT } from "@/shared/i18n";
import { ActionSheet, Button, ICON_BUTTON_CLASS } from "@/shared/ui";

type Layer = "menu" | "keluar" | "hapus";

/** Keluar atau hapus akun sebelum menyetujui. Dibuka dari ikon akun di kepala layar, atau dari "Tidak setuju?" di bawah tombol utama (`isDecline`). */
export function AccountMenu({ isDecline = false }: { isDecline?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState<Layer | null>(null);
  const layer = (id: Layer) => ({ open: open === id, onClose: () => setOpen(null) });
  const opener = { "aria-haspopup": "dialog", onClick: () => setOpen("menu") } as const;
  return (
    <>
      {isDecline ? <Button variant="teks" {...opener}>{t("Tidak setuju?")}</Button> : (
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button type="button" aria-label={t("Akun")} title={t("Akun")} className={ICON_BUTTON_CLASS} {...opener}><CircleUserRound aria-hidden size={22} strokeWidth={2} /></button>
        </div>
      )}
      <ActionSheet
        {...layer("menu")} title={isDecline ? t("Tidak setuju?") : t("Akun")} subtitle={t("Tanpa persetujuanmu, PACEY tidak menyimpan data latihan apa pun.")}
        actions={[
          { icon: LogOut, label: t("Keluar"), detail: t("Putuskan nanti; akunmu tetap ada"), onSelect: () => setOpen("keluar") },
          { icon: Trash2, label: t("Hapus akun"), detail: t("Akun ditutup dan tidak bisa dipakai lagi"), tone: "bahaya", onSelect: () => setOpen("hapus") },
        ]}
      />
      <SignOutDialog {...layer("keluar")} beforeLeave={disablePush} />
      <DeleteAccountDialog {...layer("hapus")} beforeLeave={disablePush} />
    </>
  );
}
