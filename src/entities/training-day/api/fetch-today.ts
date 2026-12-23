import { apiFetch } from "@/shared/api";
import type { Today } from "../model/types";

export const fetchToday = () => apiFetch<Today>("/api/today");
