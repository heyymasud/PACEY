"use client";

import { Bike as BikeIcon } from "lucide-react";
import { useState } from "react";
import { bikeSummary } from "@/entities/athlete";
import { BIKES_PATH } from "@/shared/config";
import { showToast } from "@/shared/lib";
import { ButtonLink, ListGroup, ListRow, SavedChoice, Sheet } from "@/shared/ui";
import { saveRideBike } from "../api/insight-api";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

/** Sepeda yang dipakai di ride ini: terpilih otomatis, bisa diganti. */
export function RideBike({ insight: { id, ride, bikes }, onSaved }: { insight: Insight; onSaved: (updated: Insight) => void }) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  if (bikes.length === 0) return <ListGroup><ListRow icon={BikeIcon} href={BIKES_PATH} label={t("Tambah sepedamu")} detail={t("Supaya coach tahu jenis dan bobotnya")} /></ListGroup>;
  const current = bikes.find((bike) => bike.id === ride.bikeId);
  return (
    <>
      <ListGroup><ListRow icon={BikeIcon} label={current?.name ?? t("Sepeda")} detail={current ? bikeSummary(t, current) : t("Belum dipilih")} onClick={() => setIsOpen(true)} /></ListGroup>
      <Sheet open={isOpen} onClose={() => setIsOpen(false)} title={t("Pakai sepeda yang mana?")}>
        <div className="flex flex-col gap-5">
          <SavedChoice legend={t("Sepeda")} options={bikes.map((bike) => ({ value: bike.id, label: bike.name, help: bikeSummary(t, bike) }))} value={ride.bikeId ?? ""} onSave={async (bikeId) => { onSaved(await saveRideBike(id, bikeId)); setIsOpen(false); showToast(t("Tercatat.")); }} />
          <ButtonLink href={BIKES_PATH}>{t("Atur sepeda")}</ButtonLink>
        </div>
      </Sheet>
    </>
  );
}
