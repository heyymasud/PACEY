"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ICON_BUTTON_CLASS, PageHeader } from "@/shared/ui";
import { useUnreadCount } from "../model/unread-context";
import { ProfileLink } from "./ProfileLink";

function NotificationLink() {
  const t = useT();
  const unread = useUnreadCount();
  const label = unread > 0 ? t("Notifikasi, {count} belum dibaca", { count: unread }) : t("Notifikasi");
  return (
    <Link href={ROUTES.notifications} aria-label={label} title={t("Notifikasi")} className={`relative ${ICON_BUTTON_CLASS}`}>
      <Bell aria-hidden size={21} strokeWidth={2.2} />
      {unread > 0 && <span aria-hidden className="absolute top-2 right-2.5 size-2.5 rounded-full bg-mark ring-2 ring-ground" />}
    </Link>
  );
}

/** Kepala layar tab: foto profil, judul, lalu aksi layar itu dan lonceng. */
export function AppHeader({ title, detail, children }: { title: string; detail?: string; /** Aksi khusus layar ini, di kiri lonceng. */ children?: ReactNode }) {
  return <PageHeader leading={<ProfileLink />} title={title} detail={detail} actions={<>{children}<NotificationLink /></>} />;
}
