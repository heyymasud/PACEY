import type { EventDetail, EventForm } from "../model/types";

/** "101,4" → 101.4; yang bukan angka dikembalikan apa adanya supaya server menolaknya dengan pesan. */
export function readNumber(text: string): number | string {
  const trimmed = text.trim();
  const value = Number(trimmed.replace(",", "."));
  return trimmed === "" || Number.isNaN(value) ? trimmed : value;
}

/** "25, 60" → [25, 60]. */
export const readStations = (text: string): (number | string)[] => text.split(/[,;\s]+/).filter(Boolean).map(readNumber);

export type FormStart = Omit<EventForm, "kind" | "route"> & Pick<EventDetail["event"], "kind" | "route">;

/** Isian formulir untuk jarak yang lebih pendek: elevasinya ikut menyusut, dan rute lamanya tidak berlaku lagi. */
export function shorten(event: EventDetail["event"], km: number): FormStart {
  const elevationM = event.elevationM === null ? null : Math.round((event.elevationM * km) / event.distanceKm);
  return { ...event, distanceKm: km, elevationM, waterStationsKm: event.waterStationsKm.filter((station) => station <= km), route: null };
}
