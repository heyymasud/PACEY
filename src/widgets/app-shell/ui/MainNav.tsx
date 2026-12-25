"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnread } from "@/entities/notification";
import { ROUTES } from "@/shared/config";
import { BrandMark } from "@/shared/ui";
import { NAV_ITEMS } from "../config/nav-items";
import { useT } from "@/shared/i18n";

const isUnder = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Pil kaca melayang di HP, kartu kaca di kiri untuk desktop. Jarak pilnya px dan lebar tombolnya mengikuti label, supaya labelnya tetap muat di teks 200%. */
export function MainNav() {
  const t = useT();
  const pathname = usePathname();
  const unread = useUnread(pathname);
  return (
    <nav
      aria-label={t("Navigasi utama")}
      data-bottom-nav
      className="bar fixed inset-x-[14px] max-[359px]:inset-x-[8px] bottom-[calc(.875rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-[30rem] rounded-[2.25rem] p-[6px] lg:sticky lg:top-6 lg:bottom-auto lg:mx-0 lg:mt-6 lg:ml-6 lg:self-start lg:p-3"
    >
      <p aria-hidden className="hidden items-center gap-3 px-2 pt-1 pb-4 text-xl font-extrabold tracking-tight lg:flex">
        <BrandMark />
        PACEY
      </p>
      <ul className="flex gap-[4px] lg:flex-col">
        {NAV_ITEMS.map(({ href, label, icon: Icon, parts = [] }) => {
          const active = [href, ...parts].some((part) => isUnder(pathname, part));
          const count = href === ROUTES.notifications && !active ? unread : 0;
          return (
            <li key={href} className="min-w-0 flex-auto">
              <Link
                href={href}
                aria-current={active ? (pathname === href ? "page" : "true") : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[1.875rem] py-1.5 text-center type-nav lg:min-h-13 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base ${active ? "accent-fill font-semibold" : "border-2 border-transparent font-medium text-ink hover:bg-field hover:underline"}`}
              >
                <span className="relative shrink-0">
                  <Icon aria-hidden className="size-[min(1.375rem,8vw)] lg:size-5.5" />
                  {count > 0 && <span aria-hidden className="absolute -top-1.5 left-3.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-bold text-on-accent">{count > 9 ? "9+" : count}</span>}
                </span>
                <span className="max-w-full tracking-tight wrap-anywhere">{t(label)}{count > 0 && <span className="sr-only">{t(", {count} belum dibaca", { count })}</span>}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
