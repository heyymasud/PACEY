import { Suspense } from "react";
import { TITLE_CLASS } from "@/shared/ui";
import { TodayView } from "./TodayView";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const todayMetadata = pageTitle("Hari ini");

export async function TodayPage() {
  const t = await getT();
  return (
    <div data-wide>
      <h1 tabIndex={-1} className={`outline-none ${TITLE_CLASS}`}>{t("Hari ini")}</h1>
      <Suspense>
        <TodayView />
      </Suspense>
    </div>
  );
}
