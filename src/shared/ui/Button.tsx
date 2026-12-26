"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const LIFT = "rounded-full motion-safe:not-disabled:hover:-translate-y-0.5 motion-safe:not-disabled:active:translate-y-px disabled:well disabled:text-muted motion-reduce:transition-none motion-reduce:not-disabled:hover:underline";

/** `biasa` dan `teks` mengikuti blok berwarna di sekitarnya (lihat `key` di tokens.css). */
const VARIANTS = {
  /** Satu per layar (DESIGN.md: Satu Aksi Utama). */
  utama: `${LIFT} accent-fill min-h-14 w-full px-cta py-2 text-lg font-bold`,
  biasa: `${LIFT} key min-h-12 px-key py-2 text-base font-semibold aria-expanded:picked`,
  /** Konfirmasi yang tidak bisa dibatalkan. */
  bahaya: `${LIFT} alarm-block min-h-12 px-key py-2 text-base font-bold`,
  teks: "not-disabled:hover:decoration-2 min-h-11 min-w-11 text-base font-medium underline underline-offset-4",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  /** Label saat proses berjalan; mengisinya membuat tombol mengabaikan ketukan. Tombolnya tetap terfokus, jadi fokus keyboard tidak hilang. */
  pendingLabel?: string | false;
};

export function Button({ variant = "biasa", pendingLabel, disabled, type = "button", className = "", onClick, children, ...rest }: ButtonProps) {
  const isPending = Boolean(pendingLabel);
  return (
    <button
      type={type}
      disabled={disabled && !isPending}
      aria-disabled={isPending || undefined}
      onClick={isPending ? (event) => event.preventDefault() : onClick}
      className={`max-w-full wrap-anywhere transition-transform active:translate-y-px disabled:active:translate-y-0 aria-disabled:cursor-wait aria-disabled:active:translate-y-0 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {isPending && <LoaderCircle aria-hidden size={20} strokeWidth={2.6} className="mr-2 inline shrink-0 align-[-.2em] motion-safe:animate-spin" />}{pendingLabel || children}
    </button>
  );
}

/** Tautan yang tampil seperti tombol: untuk aksi yang berpindah halaman. */
export function ButtonLink({ href, variant = "biasa", children }: { href: string; variant?: keyof typeof VARIANTS; children: ReactNode }) {
  return <Link href={href} className={`inline-flex max-w-full items-center justify-center text-center wrap-anywhere transition-transform active:translate-y-px ${VARIANTS[variant]}`}>{children}</Link>;
}
