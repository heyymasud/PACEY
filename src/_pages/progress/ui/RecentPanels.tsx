"use client";

import { useToday } from "@/entities/training-day";
import { Columns, ListSkeleton, LoadError } from "@/shared/ui";
import { RideList } from "./RideList";
import { TrendPanel } from "./TrendPanel";

/** Tren dan ride terakhir; datanya sama dengan Hari ini, jadi dimuat terpisah dari tier. */
export function RecentPanels() {
  const { today, error, retry } = useToday();
  if (!today) return error ? <LoadError message={error} onRetry={retry} /> : <ListSkeleton rows={3} />;
  return <Columns start={<TrendPanel trend={today.trend} />} end={<RideList rides={today.rides} />} />;
}
