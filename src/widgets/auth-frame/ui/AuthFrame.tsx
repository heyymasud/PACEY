"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SessionDial } from "@/entities/training-day";
import { LanguageToggle } from "@/features/choose-language";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS } from "@/shared/ui";
import { useT } from "@/shared/i18n";

/** Contoh sesi: gambar khas PACEY, bukan data siapa pun. */
const SAMPLE = { durationMin: 60, blocks: [{ minutes: 12, zone: 3 }, { minutes: 12, zone: 3 }], zoneTarget: 3 };

/** Bingkai layar sebelum login: Masuk dan Undangan. */
export function AuthFrame({ intro, children }: { intro: string; children: ReactNode }) {
  const t = useT();
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-5">
      <div className="flex w-full min-w-0 max-w-sm flex-col gap-6 sm:max-w-md sm:surface sm:p-10">
        <header>
          <div aria-hidden className="mb-5 [@media(max-height:43rem)]:hidden"><SessionDial session={SAMPLE} /></div>
          <h1 className="type-brand">PACEY</h1>
          <p className="mt-2 text-base text-muted">{intro}</p>
        </header>
        {children}
        <div className="flex flex-wrap items-center justify-center gap-x-5">
          <LanguageToggle />
          <Link href={ROUTES.privacy} className={`${LINK_CLASS} text-base text-muted`}>{t("Kebijakan privasi")}</Link>
        </div>
      </div>
    </main>
  );
}
