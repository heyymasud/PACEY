"use client";

import { type ReactNode, useId } from "react";
import { createPortal } from "react-dom";
import { useModal, useSubmit } from "../lib";
import { useT } from "../i18n";
import { Button } from "./Button";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Pertanyaannya, mis. "Batalkan event ini?". */
  title: string;
  confirmLabel: string;
  pendingLabel?: string;
  cancelLabel?: string;
  /** `bahaya` untuk yang tidak bisa dibatalkan. */
  variant?: "utama" | "bahaya";
  /** Melempar galat = tetap terbuka dan pesannya tampil. Menutup dialog setelah berhasil adalah tugas pemanggil. */
  onConfirm: () => unknown;
  /** Akibatnya, dan isian bila ada. */
  children: ReactNode;
};

type ConfirmFormProps = Omit<ConfirmDialogProps, "open" | "onClose"> & { id: string; dismiss: () => void };

/** Dipasang hanya selama dialognya terbuka, jadi galat lama tidak muncul lagi saat dibuka ulang. */
function ConfirmForm({ id, dismiss, title, confirmLabel, pendingLabel, cancelLabel, variant = "utama", onConfirm, children }: ConfirmFormProps) {
  const t = useT();
  const { pending, submit, message } = useSubmit(async () => { await onConfirm(); });
  return (
    <form onSubmit={(event) => { event.stopPropagation(); void submit(event); }} noValidate data-scroll className="flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-6 wrap-anywhere">
      <h2 id={`${id}-judul`} data-modal-title tabIndex={-1} className="type-heading outline-none">{title}</h2>
      <div id={`${id}-isi`} className="flex flex-col gap-3 text-base">{children}</div>
      {message && <p role="alert" className="font-medium text-danger">{message}</p>}
      <div className="mt-3 flex flex-col gap-3">
        <Button type="submit" variant={variant} pendingLabel={pending && (pendingLabel ?? confirmLabel)}>{confirmLabel}</Button>
        <Button onClick={dismiss} disabled={pending}>{cancelLabel ?? t("Batal")}</Button>
      </div>
    </form>
  );
}

/** Keputusan berdampak besar: akibatnya disebut, lalu dua tombol. Fokus masuk ke judul, jadi Enter tidak langsung menyetujui. */
export function ConfirmDialog({ open, onClose, ...form }: ConfirmDialogProps) {
  const id = useId();
  const { isRendered, dismiss, dialogProps } = useModal({ open, onDismiss: onClose });
  if (!isRendered) return null;
  return createPortal(
    <dialog {...dialogProps} role="alertdialog" aria-labelledby={`${id}-judul`} aria-describedby={`${id}-isi`} className="alert-box">
      <ConfirmForm id={id} dismiss={dismiss} {...form} />
    </dialog>,
    document.body,
  );
}
