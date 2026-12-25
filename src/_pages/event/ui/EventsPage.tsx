import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { EventsView } from "./EventsView";

export const eventsMetadata = pageTitle("Event");

export async function EventsPage() {
  const t = await getT();
  return (
    <>
      <BackLink href={ROUTES.home}>{t("Hari ini")}</BackLink>
      <h1 className={`mt-5 ${TITLE_CLASS}`}>{t("Event")}</h1>
      <EventsView />
    </>
  );
}
