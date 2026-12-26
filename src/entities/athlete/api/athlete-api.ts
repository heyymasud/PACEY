import { apiFetch, authClient } from "@/shared/api";
import type { Account, SaveResult, SectionData, Settings, Wilayah } from "../model/types";

export const fetchAccount = () => apiFetch<Account>("/api/account");

export async function saveName(name: string): Promise<void> {
  const isSaved = await authClient.updateUser({ name }).then(({ error }) => !error, () => false); // jaringan putus melempar galat bawaan browser
  if (!isSaved) throw new Error("Belum tersimpan. Coba lagi.");
}

export const fetchSettings = () => apiFetch<Settings>("/api/settings");

export const saveSection = <S extends keyof SectionData>(section: S, data: SectionData[S]) =>
  apiFetch<SaveResult>(`/api/settings/${section}`, { method: "PUT", body: data });

export const saveOnboardingStep = (step: number, data: unknown = null) =>
  apiFetch<SaveResult>("/api/onboarding/step", { method: "PUT", body: { step, data } });

export const searchWilayah = (query: string, signal: AbortSignal) =>
  apiFetch<{ items: Wilayah[] }>(`/api/wilayah?q=${encodeURIComponent(query)}`, { signal }).then((result) => result.items);
