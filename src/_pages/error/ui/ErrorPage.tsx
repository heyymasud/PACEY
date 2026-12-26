"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ROUTES } from "@/shared/config";
import { BrandMark, Button, ButtonLink, TITLE_CLASS } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** `retry` dari Next.js: mengambil dan menampilkan ulang layar yang gagal. */
type ErrorProps = { retry: () => void };

/** Layar gagal tampil di dalam AppShell: navigasinya tetap bisa dipakai. */
export function ErrorScreen({ retry }: ErrorProps) {
  const t = useT();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isHome = usePathname() === ROUTES.home;
  useEffect(() => titleRef.current?.focus(), []);
  return (
    <div className="flex max-w-md flex-col gap-6">
      <div>
        <h1 ref={titleRef} tabIndex={-1} className={`wrap-anywhere outline-none ${TITLE_CLASS}`}>{t("Layar ini gagal dibuka")}</h1>
        <p className="mt-3 text-base text-muted">{t("Ada yang salah di aplikasinya, bukan di kamu. Data yang sudah tersimpan tidak hilang. Kalau masih gagal, coba beberapa menit lagi.")}</p>
      </div>
      <div className="flex flex-col gap-3">
        <Button variant="utama" onClick={() => retry()}>{t("Coba lagi")}</Button>
        {!isHome && <ButtonLink href={ROUTES.home}>{t("Ke Hari ini")}</ButtonLink>}
      </div>
    </div>
  );
}

/** Untuk layar tanpa AppShell, misalnya Masuk dan onboarding, atau bila AppShell-nya sendiri yang gagal. */
export function ErrorPage({ retry }: ErrorProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <p aria-hidden className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><BrandMark />PACEY</p>
      <ErrorScreen retry={retry} />
    </main>
  );
}
