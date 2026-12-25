"use client";

import { Hourglass } from "lucide-react";
import type { Quota } from "../model/types";
import { useT } from "@/shared/i18n";

const LOW = 3;

/** Sisa pesan hari ini (FR-CHT-06). Saat habis kotak tulis tetap aktif: gejala darurat harus tetap terbaca. */
export function QuotaLine({ quota: { limit, remaining } }: { quota: Quota }) {
  const t = useT();
  const isLow = remaining <= LOW;
  return (
    <p className={`mb-1 px-4 pt-1 text-sm ${isLow ? "font-bold text-ink" : "text-muted"}`}>
      {isLow && <Hourglass aria-hidden size={16} className="mr-1.5 inline align-text-bottom" />}
      {remaining === 0 ? t("Pesan hari ini sudah habis. Bisa mengobrol lagi besok pukul 00.00.") : t("Sisa {remaining} dari {limit} pesan hari ini", { remaining, limit })}
    </p>
  );
}
