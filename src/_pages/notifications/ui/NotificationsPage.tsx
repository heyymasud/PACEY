import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { PageHeader } from "@/shared/ui";
import { NotificationsView } from "./NotificationsView";

export const notificationsMetadata = pageTitle("Notifikasi");

export async function NotificationsPage() {
  const t = await getT();
  return <><PageHeader back={ROUTES.home} title={t("Notifikasi")} /><NotificationsView /></>;
}
