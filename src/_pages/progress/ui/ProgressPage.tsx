import { pageTitle } from "@/shared/i18n-rsc";
import { ProgressView } from "./ProgressView";

export const progressMetadata = pageTitle("Progres");

export function ProgressPage() {
  return <div data-wide><ProgressView /></div>;
}
