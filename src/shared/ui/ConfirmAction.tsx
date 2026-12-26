"use client";

import { type ReactNode, useState } from "react";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";

type ConfirmActionProps = {
  label: string;
  /** Nama lengkap tombol pembukanya bila labelnya berulang di satu layar. */
  accessibleLabel?: string;
  /** Pertanyaan di kepala dialog. */
  title: string;
  confirmLabel: string;
  pendingLabel: string;
  variant?: "utama" | "bahaya";
  /** Melempar galat = tetap terbuka dan pesannya tampil. */
  onConfirm: () => Promise<unknown>;
  /** Akibatnya, dan isian bila ada. */
  children: ReactNode;
};

/** Tombol + dialog konfirmasinya, untuk aksi berakibat besar yang berdiri sendiri. */
export function ConfirmAction({ label, accessibleLabel, onConfirm, ...dialog }: ConfirmActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button aria-label={accessibleLabel} aria-haspopup="dialog" onClick={() => setIsOpen(true)}>{label}</Button>
      <ConfirmDialog open={isOpen} onClose={() => setIsOpen(false)} onConfirm={async () => { await onConfirm(); setIsOpen(false); }} {...dialog} />
    </>
  );
}
