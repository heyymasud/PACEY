"use client";

import Link from "next/link";
import { useState } from "react";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, INLINE_LINK_CLASS, StatusBanner } from "@/shared/ui";
import { confirmClearance } from "../api/confirm-clearance";
import { useT } from "@/shared/i18n";

/** Program terkunci (BR-PRG-12): saran ke dokter dan satu-satunya jalan membukanya (AC-ONB-02, EC-SAF-02). */
export function DoctorClearance({ onCleared, hasCoach = true }: { onCleared: () => Promise<unknown>; /** false = onboarding: Coach belum bisa dibuka. */ hasCoach?: boolean }) {
  const t = useT();
  const [allowed, setAllowed] = useState(false);
  const { pending, submit, message } = useSubmit(async () => {
    await confirmClearance();
    await onCleared();
  });
  return (
    <StatusBanner tone="terkunci" title={t("Program dikunci dulu")}>
      <p>{t("Konsultasikan ke dokter sebelum mulai latihan. Setelah diizinkan, centang di bawah untuk membuka program.")}</p>
      {hasCoach && <p className="mt-1">{t("Sambil menunggu,")}{" "}<Link href={ROUTES.chat} className={INLINE_LINK_CLASS}>{t("Coach")}</Link>{" "}{t("tetap bisa ditanya.")}</p>}
      <form onSubmit={submit} className="mt-4 flex flex-col items-stretch gap-3">
        <label className="key flex min-h-14 cursor-pointer items-center gap-3 rounded-control px-4 py-2 font-semibold hover:underline has-checked:picked">
          <input type="checkbox" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} className="size-6 shrink-0 accent-mark" />
          {t("Saya sudah diizinkan dokter")}
        </label>
        {message && <p role="alert" className="text-danger">{message}</p>}
        <Button type="submit" disabled={!allowed} pendingLabel={pending && t("Membuka…")}>{t("Buka program")}</Button>
        <p className="text-sm text-muted">{!allowed && `${t("Centang dulu izin dokter untuk membuka program.")} `}{t("Keputusan ini tanggung jawabmu; tanggalnya dicatat. PACEY bukan layanan medis.")}</p>
      </form>
    </StatusBanner>
  );
}
