"use client";

import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { INLINE_LINK_CLASS } from "@/shared/ui";

/** Isi kartu cuaca saat prakiraannya tidak ada, dengan jalan keluarnya bila ada. */
export function WeatherMissing({ missing }: { missing: "kelurahan" | "prakiraan" }) {
  const t = useT();
  if (missing === "prakiraan") return <p className="text-base text-muted">{t("Cuaca tidak tersedia. Bagian lain tetap bisa dipakai.")}</p>;
  return <p className="text-base">{t("Kelurahanmu belum diisi.")}{" "}<Link href={ROUTES.settings} className={INLINE_LINK_CLASS}>{t("Isi di Profil")}</Link></p>;
}
