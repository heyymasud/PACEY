import { ROUTES } from "@/shared/config";
import { PageHeader } from "@/shared/ui";
import { MemoriesView } from "./MemoriesView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const memoriesMetadata = pageTitle("Yang coach ingat");

export async function MemoriesPage() {
  const t = await getT();
  return (
    <>
      <PageHeader back={ROUTES.chat} title={t("Yang coach ingat")} />
      <MemoriesView />
    </>
  );
}
