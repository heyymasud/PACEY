"use client";

import { ChevronsUp, ChevronUp, CircleCheck, Feather, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { ASSESSMENT_LABELS } from "@/entities/assessment";
import { showToast } from "@/shared/lib";
import { TapChoice } from "@/shared/ui";
import { saveRpe } from "../api/insight-api";
import type { Insight, Rpe } from "../model/types";
import { useT } from "@/shared/i18n";

const OPTIONS: { value: Rpe; label: string; icon: LucideIcon }[] = [
  { value: "ringan", label: "Ringan", icon: Feather },
  { value: "pas", label: "Pas", icon: CircleCheck },
  { value: "berat", label: "Berat", icon: ChevronUp },
  { value: "sangat_berat", label: "Sangat berat", icon: ChevronsUp },
];

/** Rasa ride 1 tap (FR-INS-04): langsung tersimpan, bisa diganti, dan penilaiannya dihitung ulang di tempat. */
export function RpeChoice({ insight, onSaved }: { insight: Insight; onSaved: (updated: Insight) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<Rpe | null>(null);

  async function choose(value: Rpe) {
    if (picked) return;
    setPicked(value);
    try {
      const updated = await saveRpe(insight.id, value);
      const next = updated.assessment;
      const isChanged = next && !next.soFar && next.label !== insight.assessment?.label;
      onSaved(updated);
      showToast(isChanged ? t("Tercatat. Penilaian berubah menjadi {text}.", { text: t(ASSESSMENT_LABELS[next.label].text) }) : t("Tercatat."));
    } catch (error) {
      showToast(error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), { tone: "gagal", action: { label: t("Coba lagi"), onAction: () => void choose(value) } });
    }
    setPicked(null);
  }

  return (
    <section aria-labelledby="judul-rasa">
      <h2 id="judul-rasa" className="mb-3 type-heading">{t("Rasanya bagaimana?")}</h2>
      <TapChoice options={OPTIONS} chosen={picked ?? insight.ride.rpe} onChoose={choose} />
    </section>
  );
}
