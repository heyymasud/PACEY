import { Suspense } from "react";
import { TITLE_CLASS } from "@/shared/ui";
import { TodayView } from "./TodayView";

export const todayMetadata = { title: "Hari ini — PACEY" };

export function TodayPage() {
  return (
    <div data-wide>
      <h1 tabIndex={-1} className={`outline-none ${TITLE_CLASS}`}>Hari ini</h1>
      <Suspense>
        <TodayView />
      </Suspense>
    </div>
  );
}
