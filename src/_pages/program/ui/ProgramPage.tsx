import { pageTitle } from "@/shared/i18n-rsc";
import { ProgramView } from "./ProgramView";

export const programMetadata = pageTitle("Program");

export function ProgramPage() {
  return <div data-wide><ProgramView /></div>;
}
