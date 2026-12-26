"use client";

import { Activity, Calculator, ChartColumn } from "lucide-react";
import { useState } from "react";
import type { Progress } from "@/entities/progress";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { ListGroup, ListRow, Sheet } from "@/shared/ui";

const ROWS: { key: keyof Progress["values"]; label: string }[] = [
  { key: "sesuai", label: "Sesi sesuai rencana" },
  { key: "sebagian", label: "Sesi sebagian sesuai" },
  { key: "belum_sesuai", label: "Sesi belum sesuai" },
  { key: "minggu_penuh", label: "Semua sesi seminggu dijalani" },
  { key: "misi", label: "Satu misi selesai" },
  { key: "lencana", label: "Lencana baru" },
  { key: "istirahat", label: "Hari istirahat tanpa ride berat" },
  { key: "ride_bebas", label: "Ride bebas, sekali sehari" },
  { key: "checkin", label: "Check-in pagi" },
];

/** Jalan ke angka lengkap dan tabel XP (BR-GAM-01). */
export function XpGuide({ values }: Pick<Progress, "values">) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ListGroup title={t("Selengkapnya")}>
        <ListRow icon={ChartColumn} href={ROUTES.metrics} label={t("Ringkasan")} detail={t("Hasil latihanmu bersama PACEY")} />
        <ListRow icon={Calculator} label={t("Cara XP dihitung")} onClick={() => setIsOpen(true)} />
        <ListRow icon={Activity} href={EXTERNAL_URLS.intervals} label={t("Buka intervals.icu")} detail={t("Data lengkap semua ride-mu")} />
      </ListGroup>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} title={t("Cara XP dihitung")}>
        <dl>
          {ROWS.map(({ key, label }) => (
            <div key={key} className="flex justify-between gap-4 border-rule py-2.5 not-first:border-t"><dt className="min-w-0">{t(label)}</dt><dd className="shrink-0 font-semibold">{t("{xp} XP", { xp: values[key] })}</dd></div>
          ))}
        </dl>
        <p className="mt-3 max-w-prose text-base text-muted">{t("XP dihitung dari data ride-mu dan ikut berubah bila datanya diperbaiki. Tier yang sudah kamu capai tidak pernah turun.")}</p>
      </Sheet>
    </>
  );
}
