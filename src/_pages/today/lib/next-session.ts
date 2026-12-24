import type { Session } from "@/entities/training-day";

/** Sesi terbuka pertama setelah hari ini; istirahat dan yang terlewat dilewati. */
export const nextSession = (sessions: Session[], today: string) =>
  sessions.find(({ kind, date, status }) => kind !== "istirahat" && date > today && status !== "selesai" && status !== "terlewat") ?? null;
