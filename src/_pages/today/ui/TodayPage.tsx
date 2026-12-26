import { Suspense } from "react";
import { pageTitle } from "@/shared/i18n-rsc";
import { TodayView } from "./TodayView";

export const todayMetadata = pageTitle("Hari ini");

export function TodayPage() {
  return <div data-wide><Suspense><TodayView /></Suspense></div>;
}
