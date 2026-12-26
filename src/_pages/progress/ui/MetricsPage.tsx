import { ROUTES } from "@/shared/config";
import { PageHeader } from "@/shared/ui";
import { MetricsView } from "./MetricsView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const metricsMetadata = pageTitle("Ringkasan");

export async function MetricsPage() {
  const t = await getT();
  return (
    <>
      <PageHeader back={ROUTES.progress} title={t("Ringkasan")} />
      <MetricsView />
    </>
  );
}
