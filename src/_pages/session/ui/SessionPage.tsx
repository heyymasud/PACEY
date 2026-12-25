import { SessionView } from "./SessionView";
import { pageTitle } from "@/shared/i18n-rsc";

export const sessionMetadata = pageTitle("Sesi");

export async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  return <SessionView initialId={(await params).id} />;
}
