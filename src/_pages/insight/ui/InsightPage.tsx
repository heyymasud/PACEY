import { InsightView } from "./InsightView";

export const insightMetadata = { title: "Insight — PACEY" };

export async function InsightPage({ params }: { params: Promise<{ id: string }> }) {
  return <InsightView rideId={(await params).id} />;
}
