import { TITLE_CLASS } from "@/shared/ui";
import { NotificationsView } from "./NotificationsView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const notificationsMetadata = pageTitle("Notifikasi");

export async function NotificationsPage() {
  const t = await getT();
  return <><h1 className={TITLE_CLASS}>{t("Notifikasi")}</h1><NotificationsView /></>;
}
