"use client";

import { Medal, Pencil } from "lucide-react";
import Link from "next/link";
import { type Profile, refreshAccount, useAccount } from "@/entities/athlete";
import { Avatar, TIER_NAMES } from "@/entities/progress";
import { useToday } from "@/entities/training-day";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { Button, DataField, Panel, STATS_CLASS } from "@/shared/ui";

/** Siapa yang masuk, tier-nya, dan tiga angka tubuh. */
export function ProfileHeader({ profile, onEditName }: { profile: Profile | null; onEditName: () => void }) {
  const t = useT();
  const { account, error } = useAccount();
  const { today } = useToday();
  const fitness = today?.trend.at(-1)?.ctl;
  return (
    <section aria-label={t("Identitas")} className="mb-8">
      <div className="flex min-h-22 flex-wrap items-center gap-4">
        <span aria-hidden className="well size-22 shrink-0 overflow-hidden rounded-full">{account && <Avatar tier={account.tier} gender={account.gender} className="size-22" />}</span>
        {!account && error && (
          <div className="min-w-[min(100%,11rem)] flex-1">
            <p role="alert" className="text-base">{t(error)}</p>
            <Button variant="teks" onClick={() => void refreshAccount()}>{t("Coba lagi")}</Button>
          </div>
        )}
        {account && (
          <div className="min-w-[min(100%,11rem)] flex-1 wrap-anywhere">
            <button type="button" aria-haspopup="dialog" onClick={onEditName} className="-my-1.5 inline-flex min-h-11 items-center gap-2 text-left type-heading hover:underline">{account.name || t("Tambah namamu")}<Pencil aria-hidden size={16} strokeWidth={2.4} className="shrink-0 text-muted" /><span className="sr-only">, {t("ubah nama")}</span></button>
            <p className="text-sm text-muted">{account.email}</p>
            <Link href={ROUTES.progress} className="-my-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-mark hover:underline"><Medal aria-hidden size={17} strokeWidth={2.4} />{t("Tier {tier}: {name}", { tier: account.tier, name: t(TIER_NAMES[account.tier - 1]) ?? "" })}</Link>
          </div>
        )}
      </div>
      <div className="mt-4"><Panel><div className={STATS_CLASS}>
        <DataField label={t("Berat")} value={profile && profile.weightKg.toLocaleString(t.locale)} unit={t("kg")} />
        <DataField label={t("Tinggi")} value={profile && profile.heightCm.toLocaleString(t.locale)} unit={t("cm")} />
        <DataField label={t("Kebugaran")} value={fitness === undefined ? null : Math.round(fitness).toLocaleString(t.locale)} />
      </div></Panel></div>
    </section>
  );
}
