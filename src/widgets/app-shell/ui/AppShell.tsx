"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useUnread } from "@/entities/notification";
import { UnreadContext } from "../model/unread-context";
import { MainNav } from "./MainNav";
import { useT } from "@/shared/i18n";

const CONTENT_ID = "konten";

/** Kerangka semua layar setelah login: navigasi dan kolom baca di tengah ruang yang tersisa. Layar bertanda `data-wide` melebar untuk dua kolom. */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const unread = useUnread(usePathname());
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a href={`#${CONTENT_ID}`} className="sr-only z-20 bg-ink font-semibold text-ground focus:not-sr-only focus:rounded-full focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3">
        {t("Lewati ke konten")}
      </a>
      <MainNav />
      <main id={CONTENT_ID} tabIndex={-1} className="mx-auto w-full max-w-[40rem] wrap-break-word px-5 pt-top-safe pb-28 outline-none lg:pt-8 lg:has-data-wide:max-w-[68rem] lg:px-8 xl:px-10 lg:pb-16">
        <UnreadContext value={unread}>{children}</UnreadContext>
      </main>
    </div>
  );
}
