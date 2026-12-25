import { InsightView } from "./InsightView";
import { pageTitle } from "@/shared/i18n-rsc";

export const insightMetadata = pageTitle("Insight");

export async function InsightPage({ params }: { params: Promise<{ id: string }> }) {
  return <InsightView rideId={(await params).id} />;
}
