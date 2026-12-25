import { apiFetch } from "@/shared/api";
import type { EventDetail, EventForm, EventList, RouteFile } from "../model/types";

type Saved = { id: string; /** Program minggu ini sedang disusun ulang. */ replan: boolean };
const pathOf = (id: string) => `/api/events/${encodeURIComponent(id)}`;

export const fetchEvents = () => apiFetch<EventList>("/api/events");
export const fetchEvent = (id: string) => apiFetch<EventDetail>(pathOf(id));
/** Tanpa id = event baru. */
export const saveEvent = (id: string | null, body: EventForm) => (id === null ? apiFetch<Saved>("/api/events", { method: "POST", body }) : apiFetch<Saved>(pathOf(id), { method: "PUT", body }));
export const cancelEvent = (id: string) => apiFetch<Saved>(pathOf(id), { method: "DELETE" });
export const saveSafeFinish = (id: string, safeFinish: boolean) => apiFetch<unknown>(pathOf(id), { method: "PATCH", body: { safeFinish } });

export function readRouteFile(file: File) {
  const body = new FormData();
  body.set("file", file);
  return apiFetch<RouteFile>("/api/events/gpx", { method: "POST", body });
}
