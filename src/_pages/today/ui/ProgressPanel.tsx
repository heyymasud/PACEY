"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Avatar, type ProgressCard, TIER_NAMES, TierStatus } from "@/entities/progress";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";

/** Pintu ke halaman Progres; seluruh kartunya satu tautan. */
export function ProgressPanel({ progress }: { progress: ProgressCard }) {
  const t = useT();
  const { tier, gender, missions } = progress;
  return (
    <Link href={ROUTES.progress} className="group surface flex flex-wrap items-center gap-4 px-5 py-4 transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px">
      <Avatar tier={tier} gender={gender} className="size-20" />
      <span className="min-w-[min(100%,10rem)] flex-1">
        <span className="mb-2 flex items-center justify-between gap-2 type-heading group-hover:underline">{t("Tier {tier}: {name}", { tier, name: t(TIER_NAMES[tier - 1]) ?? "" })}<ChevronRight aria-hidden size={20} className="shrink-0 text-muted" /></span>
        <TierStatus {...progress} />
        {missions.total > 0 && <span className="block text-base text-muted">{t("{done} dari {total} misi selesai", missions)}</span>}
      </span>
    </Link>
  );
}
