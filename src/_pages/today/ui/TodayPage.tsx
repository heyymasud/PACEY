import { Suspense } from "react";
import { TodayView } from "./TodayView";

export const todayMetadata = { title: "Hari ini — PACEY" };

export function TodayPage() {
  return (
    <>
      <h1 tabIndex={-1} className="outline-none font-data text-[min(3rem,13vw)] leading-none font-bold tracking-tight">Hari ini</h1>
      <Suspense>
        <TodayView />
      </Suspense>
    </>
  );
}
