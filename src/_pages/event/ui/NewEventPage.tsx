import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { PageHeader } from "@/shared/ui";
import { NewEventView } from "./NewEventView";

export const newEventMetadata = pageTitle("Tambah event");

export async function NewEventPage() {
  const t = await getT();
  return (
    <>
      <PageHeader back={ROUTES.events} title={t("Tambah event")} />
      <NewEventView />
    </>
  );
}
