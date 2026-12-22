import { Bell, Bike, type LucideIcon, MessageCircle, Settings } from "lucide-react";
import { ROUTES } from "@/shared/config";

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: ROUTES.today, label: "Hari ini", icon: Bike },
  { href: ROUTES.chat, label: "Coach", icon: MessageCircle },
  { href: ROUTES.notifications, label: "Notifikasi", icon: Bell },
  { href: ROUTES.settings, label: "Pengaturan", icon: Settings },
];
