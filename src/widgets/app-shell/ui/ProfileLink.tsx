"use client";

import Link from "next/link";
import { useAccount } from "@/entities/athlete";
import { Avatar } from "@/entities/progress";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";

/** Foto profil di kiri atas keempat tab: pintu ke Profil dan pengaturan. */
export function ProfileLink() {
  const t = useT();
  const { account } = useAccount();
  return (
    <Link href={ROUTES.settings} aria-label={t("Profil dan pengaturan")} title={t("Profil dan pengaturan")} className="well grid size-11 shrink-0 place-items-center overflow-hidden rounded-full transition-opacity hover:opacity-80">
      {account && <span aria-hidden className="fade-in"><Avatar tier={account.tier} gender={account.gender} className="size-11" /></span>}
    </Link>
  );
}
