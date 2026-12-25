import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { MemoriesView } from "./MemoriesView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const memoriesMetadata = pageTitle("Yang coach ingat");

export async function MemoriesPage() {
  const t = await getT();
  return (
    <>
      <BackLink href={ROUTES.chat}>{t("Coach")}</BackLink>
      <h1 tabIndex={-1} className={`mt-5 mb-6 outline-none ${TITLE_CLASS}`}>{t("Yang coach ingat tentang kamu")}</h1>
      <MemoriesView />
    </>
  );
}
