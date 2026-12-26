"use client";

import { RefreshCw } from "lucide-react";
import type { Today } from "@/entities/training-day";
import { type T, useT } from "@/shared/i18n";
import { ListGroup, ListRow } from "@/shared/ui";
import { useSync } from "../model/use-sync";

const formatTime = (t: T, iso: string) => new Date(iso).toLocaleString(t.locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Kaki layar: kapan data terakhir diambil. */
export function SyncRow({ today, reload }: { today: Today; reload: () => Promise<Today> }) {
  const t = useT();
  const { pending, run } = useSync(today, reload, t("Sudah terbaru. Belum ada ride baru."));
  if (today.connection !== "terhubung") return null;
  return (
    <ListGroup>
      <ListRow
        icon={RefreshCw} hasChevron={false} pending={pending} onClick={() => run()} label={t("Sinkronkan sekarang")}
        detail={pending ? t("Mengambil data terbaru…") : today.lastSyncAt ? t("Disinkronkan {time}", { time: formatTime(t, today.lastSyncAt) }) : t("Belum pernah disinkronkan")}
      />
    </ListGroup>
  );
}
