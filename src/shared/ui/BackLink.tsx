"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { useT } from "../i18n";
import { ICON_BUTTON_CLASS } from "./icon-button-class";

/** Belum ada di semua browser; tanpa ini tujuannya `href`. */
type WithNavigation = Window & { navigation?: { canGoBack: boolean } };

/** Kembali ke layar asalnya; `href` = layar induknya, bila halaman ini dibuka langsung (notifikasi, tautan). */
export function BackLink({ href }: { href: string }) {
  const t = useT();
  const router = useRouter();
  function goBack(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !(window as WithNavigation).navigation?.canGoBack) return;
    event.preventDefault();
    router.back();
  }
  return <Link href={href} onClick={goBack} aria-label={t("Kembali")} title={t("Kembali")} className={ICON_BUTTON_CLASS}><ArrowLeft aria-hidden size={21} strokeWidth={2.4} /></Link>;
}
