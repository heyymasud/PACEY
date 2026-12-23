import { TITLE_CLASS } from "@/shared/ui";
import { NotificationsView } from "./NotificationsView";

export const notificationsMetadata = { title: "Notifikasi — PACEY" };

export function NotificationsPage() {
  return <><h1 className={TITLE_CLASS}>Notifikasi</h1><NotificationsView /></>;
}
