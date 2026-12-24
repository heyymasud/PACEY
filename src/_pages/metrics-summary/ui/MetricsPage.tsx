import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { MetricsView } from "./MetricsView";

export const metricsMetadata = { title: "Ringkasan — PACEY" };

export function MetricsPage() {
  return (
    <>
      <BackLink href={ROUTES.settings}>Pengaturan</BackLink>
      <h1 className={`mt-5 ${TITLE_CLASS}`}>Ringkasan</h1>
      <MetricsView />
    </>
  );
}
