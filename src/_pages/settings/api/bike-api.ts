import type { Bike, OwnedBike } from "@/entities/athlete";
import { apiFetch } from "@/shared/api";

/** Angka yang tidak terbaca dikirim sebagai teks dan ditolak server dengan pesan di fieldnya. */
export type BikeInput = { name: string; kind: Bike | undefined; weightKg: number | string | null };
type Bikes = { bikes: OwnedBike[] };
const path = (id: string) => `/api/bikes/${encodeURIComponent(id)}`;

export const fetchBikes = () => apiFetch<Bikes>("/api/bikes");
export const saveBike = (id: string | null, body: BikeInput) => (id === null ? apiFetch<Bikes>("/api/bikes", { method: "POST", body }) : apiFetch<Bikes>(path(id), { method: "PUT", body }));
export const deleteBike = (id: string) => apiFetch<Bikes>(path(id), { method: "DELETE" });
