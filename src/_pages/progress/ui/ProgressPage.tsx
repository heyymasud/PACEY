import { ROUTES } from "@/shared/config";
import { getT, pageTitle } from "@/shared/i18n-rsc";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { ProgressView } from "./ProgressView";

export const progressMetadata = pageTitle("Progresmu");

export async function ProgressPage() {
  const t = await getT();
  return (
    <div data-wide>
      <BackLink href={ROUTES.home}>{t("Hari ini")}</BackLink>
      <h1 className={`mt-5 ${TITLE_CLASS}`}>{t("Progresmu")}</h1>
      <ProgressView />
    </div>
  );
}
