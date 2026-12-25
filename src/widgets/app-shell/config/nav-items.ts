import { Bell, Bike, type LucideIcon, MessageSquareText, Settings } from "lucide-react";
import { ROUTES } from "@/shared/config";

/** `parts` = halaman dalam yang ikut menyalakan tab ini. */
export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon; parts?: string[] }[] = [
  { href: ROUTES.home, label: "Hari ini", icon: Bike, parts: [ROUTES.session, ROUTES.insight, ROUTES.progress, ROUTES.monthReport] },
  { href: ROUTES.chat, label: "Coach", icon: MessageSquareText },
  { href: ROUTES.notifications, label: "Notifikasi", icon: Bell, parts: [ROUTES.weeklyReport] },
  { href: ROUTES.settings, label: "Pengaturan", icon: Settings, parts: [ROUTES.metrics, ROUTES.fuelStock] },
];
