import { apiFetch } from "@/shared/api";
import type { SaveResult, SectionData, Settings, Wilayah } from "../model/types";

export const fetchSettings = () => apiFetch<Settings>("/api/settings");

export const saveSection = <S extends keyof SectionData>(section: S, data: SectionData[S]) =>
  apiFetch<SaveResult>(`/api/settings/${section}`, { method: "PUT", body: data });

export const saveOnboardingStep = (step: number, data: unknown = null) =>
  apiFetch<SaveResult>("/api/onboarding/step", { method: "PUT", body: { step, data } });

export const searchWilayah = (query: string, signal: AbortSignal) =>
  apiFetch<{ items: Wilayah[] }>(`/api/wilayah?q=${encodeURIComponent(query)}`, { signal }).then((result) => result.items);
