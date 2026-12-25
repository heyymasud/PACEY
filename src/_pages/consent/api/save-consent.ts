import { apiFetch } from "@/shared/api";
import { POLICY_VERSION } from "@/shared/config";

export const saveConsent = () => apiFetch<unknown>("/api/consent", { method: "POST", body: { version: POLICY_VERSION, health: true, ai: true } });
