"use client";

import { useRouter } from "next/navigation";
import { savedEventPath } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { ListSkeleton, LoadError } from "@/shared/ui";
import { fetchEvents } from "../api/event-api";
import { EventForm } from "./EventForm";

/** Formulir panjang punya halaman sendiri, bukan lembar (brief interaksi-mobile). */
export function NewEventView() {
  const router = useRouter();
  const { data, error, retry } = useLoad(fetchEvents);
  if (!data) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton rows={4} />;
  const main = data.events.find(({ daysUntil, isMain }) => daysUntil >= 0 && isMain);
  return <EventForm eventId={null} today={data.today} initial={null} otherMain={main?.name ?? null} onSaved={async ({ id, replan }) => router.replace(savedEventPath(id, replan))} />;
}
