import { pageTitle } from "@/shared/i18n-rsc";
import { EventView } from "./EventView";

export const eventMetadata = pageTitle("Event");

type EventPageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ susun?: string }> };

export async function EventPage({ params, searchParams }: EventPageProps) {
  return <EventView id={(await params).id} isReplanned={(await searchParams).susun !== undefined} />;
}
