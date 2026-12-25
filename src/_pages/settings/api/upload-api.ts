import { apiFetch } from "@/shared/api";

export function uploadRide(file: File) {
  const body = new FormData();
  body.set("file", file);
  return apiFetch<{ duplicate: boolean }>("/api/uploads", { method: "POST", body });
}
