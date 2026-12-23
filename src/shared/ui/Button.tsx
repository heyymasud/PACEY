import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

/** `biasa` dan `teks` mewarisi warna sekitarnya, jadi tetap terbaca di blok tinta terbalik. */
const VARIANTS = {
  /** Satu per layar (DESIGN.md: Satu Oranye). */
  utama: "min-h-14 w-full bg-accent px-4 py-2 text-2xl font-bold tracking-wide text-on-accent uppercase font-data",
  biasa: "min-h-12 border border-current px-4 py-2 text-base font-semibold",
  teks: "min-h-11 min-w-11 text-base font-medium underline underline-offset-4",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  /** Label saat proses berjalan; mengisinya menonaktifkan tombol. */
  pendingLabel?: string | false;
};

export function Button({ variant = "biasa", pendingLabel, disabled, type = "button", className = "", children, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || Boolean(pendingLabel)}
      className={`max-w-full wrap-anywhere transition-transform active:translate-y-px disabled:active:translate-y-0 ${pendingLabel ? "disabled:cursor-wait" : "disabled:cursor-not-allowed disabled:border-dashed disabled:line-through"} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {pendingLabel || children}
    </button>
  );
}

/** Tautan yang tampil seperti tombol: untuk aksi yang berpindah halaman. */
export function ButtonLink({ href, variant = "biasa", children }: { href: string; variant?: keyof typeof VARIANTS; children: ReactNode }) {
  return <Link href={href} className={`inline-flex max-w-full items-center justify-center text-center wrap-anywhere transition-transform active:translate-y-px ${VARIANTS[variant]}`}>{children}</Link>;
}
