import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { PageHeader } from "@/shared/ui";
import { EventsView } from "./EventsView";

export const eventsMetadata = pageTitle("Event");

export async function EventsPage() {
  const t = await getT();
  return (
    <>
      <PageHeader back={ROUTES.program} title={t("Event")} />
      <EventsView />
    </>
  );
}
