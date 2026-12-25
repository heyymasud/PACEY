"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useSubmit } from "../lib";
import { Button } from "./Button";
import { useT } from "../i18n";

type ConfirmActionProps = {
  label: string;
  /** Nama lengkap tombol pembukanya bila labelnya berulang di satu layar. */
  accessibleLabel?: string;
  confirmLabel: string;
  pendingLabel: string;
  variant?: "biasa" | "bahaya";
  /** Melempar galat = tetap terbuka dan pesannya tampil. */
  onConfirm: () => Promise<unknown>;
  /** Akibatnya, dan isian bila ada. */
  children: ReactNode;
};

/** Aksi berakibat besar: tombol teks yang membuka konfirmasi di tempat. Fokus masuk ke konfirmasi dan kembali saat ditutup. */
export function ConfirmAction({ label, accessibleLabel, confirmLabel, pendingLabel, variant = "biasa", onConfirm, children }: ConfirmActionProps) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const wasOpen = useRef(false);
  const panelRef = useRef<HTMLFormElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const { pending, submit, message } = useSubmit(async () => { await onConfirm(); setIsOpen(false); });
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    if (isOpen) panelRef.current?.focus();
    else triggerRef.current?.querySelector("button")?.focus();
  }, [isOpen]);

  if (!isOpen) return <div ref={triggerRef}><Button variant="teks" aria-label={accessibleLabel} onClick={() => setIsOpen(true)}>{label}</Button></div>;
  return (
    <form ref={panelRef} tabIndex={-1} role="group" aria-label={accessibleLabel ?? label} onSubmit={submit} noValidate className="flex w-full max-w-prose flex-col gap-3 text-base wrap-anywhere outline-none">
      {children}
      {message && <p role="alert" className="font-medium text-danger">{message}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant={variant} pendingLabel={pending && pendingLabel}>{confirmLabel}</Button>
        <Button onClick={() => setIsOpen(false)} disabled={pending}>{t("Batal")}</Button>
      </div>
    </form>
  );
}
