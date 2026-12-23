import { apiFetch } from "@/shared/api";
import type { NotificationItem } from "../model/types";

export const fetchNotifications = () => apiFetch<{ items: NotificationItem[] }>("/api/notifications");
/** `url` = hanya notifikasi yang membuka layar itu; tanpa isi = semuanya. */
export const markRead = (url?: string) => apiFetch<{ unread: number }>("/api/notifications/read", { method: "POST", body: { url } });
