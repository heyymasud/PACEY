import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { MetricsView } from "./MetricsView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const metricsMetadata = pageTitle("Ringkasan");

export async function MetricsPage() {
  const t = await getT();
  return (
    <>
      <BackLink href={ROUTES.settings}>{t("Pengaturan")}</BackLink>
      <h1 className={`mt-5 ${TITLE_CLASS}`}>{t("Ringkasan")}</h1>
      <MetricsView />
    </>
  );
}
