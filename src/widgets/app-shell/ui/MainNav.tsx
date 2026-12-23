"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnread } from "@/entities/notification";
import { ROUTES } from "@/shared/config";
import { NAV_ITEMS } from "../config/nav-items";

/** Bilah bawah di HP, kolom kiri di desktop. */
export function MainNav() {
  const pathname = usePathname();
  const unread = useUnread(pathname);
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-ground pb-[env(safe-area-inset-bottom)] lg:static lg:border-t-0 lg:border-r lg:pb-0"
    >
      <ul className="flex lg:sticky lg:top-0 lg:flex-col">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          const count = href === ROUTES.notifications && !active ? unread : 0;
          return (
            <li key={href} className="min-w-0 flex-1 border-rule not-first:border-l lg:border-b lg:not-first:border-l-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center text-xs font-semibold focus-visible:-outline-offset-4 lg:flex-row lg:justify-start lg:gap-3 lg:px-5 lg:text-base ${active ? "bg-ink text-ground focus-visible:outline-ground" : "text-muted hover:text-ink"}`}
              >
                <span className="relative shrink-0">
                  <Icon aria-hidden size={22} />
                  {count > 0 && <span aria-hidden className="absolute -top-1.5 left-3.5 min-w-5 bg-ink px-1 text-center text-xs leading-5 font-bold text-ground">{count > 9 ? "9+" : count}</span>}
                </span>
                <span className="max-w-full wrap-anywhere">{label}{count > 0 && <span className="sr-only">, {count} belum dibaca</span>}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
