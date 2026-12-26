"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/shared/ui";
import { NAV_ITEMS } from "../config/nav-items";
import { useT } from "@/shared/i18n";

const isUnder = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Bilah di dasar layar HP, kartu di kiri untuk desktop. Lebar tombolnya sama rata, supaya labelnya tetap muat di teks 200%. */
export function MainNav() {
  const t = useT();
  const pathname = usePathname();
  /** Layar dalam tetap menyalakan tab asalnya, seperti aplikasi HP. */
  const [origin, setOrigin] = useState<string | null>(null);
  const tab = NAV_ITEMS.find(({ href }) => href === pathname)?.href;
  if (tab && tab !== origin) setOrigin(tab);
  const current = tab ?? origin ?? NAV_ITEMS.find(({ parts = [] }) => parts.some((part) => isUnder(pathname, part)))?.href;
  return (
    <nav
      aria-label={t("Navigasi utama")}
      data-bottom-nav
      className="fixed inset-x-0 bottom-0 z-10 max-lg:dock pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-6 lg:bottom-auto lg:mt-6 lg:ml-6 lg:self-start lg:surface lg:p-3"
    >
      <p aria-hidden className="hidden items-center gap-3 px-2 pt-1 pb-4 text-xl font-extrabold tracking-tight lg:flex">
        <BrandMark />
        PACEY
      </p>
      <ul className="mx-auto flex max-w-[30rem] px-2 lg:flex-col lg:gap-1 lg:px-0">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === current;
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? (tab ? "page" : "true") : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-control text-center type-nav font-semibold transition-colors focus-visible:-outline-offset-4 lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base ${active ? "text-mark lg:bg-mark/12 forced-colors:underline" : "text-muted hover:text-ink lg:hover:bg-ink/5"}`}
              >
                <Icon aria-hidden strokeWidth={active ? 2.6 : 2} className="size-[min(1.5rem,8vw)] shrink-0 lg:size-5.5" />
                <span className="max-w-full wrap-anywhere">{t(label)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
