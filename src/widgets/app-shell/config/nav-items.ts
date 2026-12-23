import { Bell, Bike, type LucideIcon, Settings } from "lucide-react";
import { ROUTES } from "@/shared/config";

/** Coach (S7) ditambahkan bersama layarnya, supaya tidak ada menu yang membuka 404. */
export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: ROUTES.home, label: "Hari ini", icon: Bike },
  { href: ROUTES.notifications, label: "Notifikasi", icon: Bell },
  { href: ROUTES.settings, label: "Pengaturan", icon: Settings },
];
