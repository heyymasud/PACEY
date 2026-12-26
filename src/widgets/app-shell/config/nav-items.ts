import { Bike, CalendarDays, ChartNoAxesColumn, type LucideIcon, MessageSquareText } from "lucide-react";
import { ROUTES } from "@/shared/config";

/** `parts` = layar dalam yang dimiliki tab ini, bila dibuka langsung. */
export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon; parts?: string[] }[] = [
  { href: ROUTES.home, label: "Hari ini", icon: Bike },
  { href: ROUTES.program, label: "Program", icon: CalendarDays, parts: [ROUTES.session, ROUTES.events] },
  { href: ROUTES.chat, label: "Coach", icon: MessageSquareText, parts: [ROUTES.memories] },
  { href: ROUTES.progress, label: "Progres", icon: ChartNoAxesColumn, parts: [ROUTES.insight, ROUTES.monthReport, ROUTES.weeklyReport, ROUTES.metrics] },
];
