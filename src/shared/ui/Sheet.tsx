"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModal } from "../lib";
import { useT } from "../i18n";
import { ConfirmDialog } from "./ConfirmDialog";
import { ICON_BUTTON_CLASS } from "./icon-button-class";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Di bawah judul, mis. nama sesinya. */
  subtitle?: string;
  /** Berisi formulir: menutup setelah ada isian yang berubah meminta konfirmasi dulu. */
  isForm?: boolean;
  children: ReactNode;
};

/** Lembar dari dasar layar untuk mengubah atau mengisi sesuatu; di desktop dialog di tengah. Isinya baru dipasang saat dibuka. */
export function Sheet({ open, onClose, title, subtitle, isForm = false, children }: SheetProps) {
  const t = useT();
  const titleId = useId();
  const isDirty = useRef(false);
  const [isAsking, setIsAsking] = useState(false);
  // Pemanggil bisa menutup sendiri setelah menyimpan, jadi dihitung ulang tiap kali dibuka.
  useEffect(() => { if (open) isDirty.current = false; }, [open]);
  const close = () => { setIsAsking(false); onClose(); };
  const { isRendered, dismiss, dialogProps } = useModal({ open, canSwipe: true, onDismiss: () => (isForm && isDirty.current ? setIsAsking(true) : close()) });
  const markDirty = () => { isDirty.current = true; };
  if (!isRendered) return null;
  // Di <body>: warna blok peringatan dan perataan teks pembukanya tidak ikut masuk ke lembar.
  return createPortal(
    <dialog {...dialogProps} aria-labelledby={titleId} className="sheet">
      <div className="relative shrink-0 px-5 pt-6 pb-3 lg:px-7">
        <span aria-hidden className="absolute top-2.5 left-1/2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-edge/55 lg:hidden" />
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} data-modal-title tabIndex={-1} className="min-w-0 pt-2 type-heading wrap-anywhere outline-none">{title}</h2>
          <button type="button" onClick={dismiss} aria-label={t("Tutup")} className={`-mr-1 ${ICON_BUTTON_CLASS}`}><X aria-hidden size={20} strokeWidth={2.4} /></button>
        </div>
      </div>
      {/* Isian yang ditutup lalu dibuka lagi mulai dari yang tersimpan, karena isinya dilepas setelah tertutup. */}
      <div data-scroll onInput={markDirty} onChange={markDirty} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-base wrap-anywhere lg:px-7 lg:pb-7">
        {/* Ikut bergulir: dengan teks besar, kepala lembar tidak menghabiskan layar. */}
        {subtitle && <p className="-mt-2 mb-5 text-muted">{subtitle}</p>}
        {children}
      </div>
      <ConfirmDialog open={isAsking} onClose={() => setIsAsking(false)} onConfirm={close} title={t("Buang perubahan?")} confirmLabel={t("Buang")} cancelLabel={t("Lanjut mengisi")} variant="bahaya">{t("Isian yang belum disimpan akan hilang.")}</ConfirmDialog>
    </dialog>,
    document.body,
  );
}
