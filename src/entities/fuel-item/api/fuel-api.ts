import { apiFetch } from "@/shared/api";
import type { FuelItems, NewFuelItem } from "../model/types";

export const fetchFuelItems = () => apiFetch<FuelItems>("/api/fuel/items");
export const addFuelItem = (item: NewFuelItem) => apiFetch<{ id: string }>("/api/fuel/items", { method: "POST", body: item });
export const saveFuelStock = (itemIds: string[]) => apiFetch("/api/fuel/stock", { method: "PUT", body: { itemIds } });
export const saveFuelVisibility = (visibility: { itemId: string; hidden: boolean; checkedFor: string[] }) => apiFetch("/api/fuel/visibility", { method: "PUT", body: visibility });
export const swapFuelItem = (fromId: string, toId: string) => apiFetch("/api/fuel/stock/swap", { method: "POST", body: { fromId, toId } });
export const resetFuelLevel = () => apiFetch("/api/fuel/level", { method: "DELETE" });
