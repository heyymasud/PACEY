import { apiFetch } from "@/shared/api";

/** Susun program pertama; AI dipanggil sekali, program yang sudah ada tidak diubah. */
export const completeOnboarding = () => apiFetch<{ status: "tersusun" | "sudah_ada" | "terkunci" | "dijeda" }>("/api/onboarding/complete", { method: "POST" });
