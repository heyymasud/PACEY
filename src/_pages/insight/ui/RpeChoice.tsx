"use client";

import { ChevronsUp, ChevronUp, CircleCheck, Feather, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { ASSESSMENT_LABELS } from "@/entities/assessment";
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
  const [result, setResult] = useState<{ text: string; failed: boolean } | null>(null);

  async function choose(value: Rpe) {
    if (picked) return;
    setPicked(value);
    setResult(null);
    try {
      const updated = await saveRpe(insight.id, value);
      const next = updated.assessment;
      const isChanged = next && !next.soFar && next.label !== insight.assessment?.label;
      onSaved(updated);
      setResult({ text: isChanged ? t("Tercatat. Penilaian berubah menjadi {text}.", { text: t(ASSESSMENT_LABELS[next.label].text) }) : t("Tercatat."), failed: false });
    } catch (error) {
      setResult({ text: error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), failed: true });
    }
    setPicked(null);
  }

  return (
    <section aria-labelledby="judul-rasa">
      <h2 id="judul-rasa" className="mb-3 type-heading">{t("Rasanya bagaimana?")}</h2>
      <TapChoice options={OPTIONS} chosen={picked ?? insight.ride.rpe} onChoose={choose} />
      <p role="status" className={result ? `mt-3 ${result.failed ? "text-danger" : "text-muted"}` : "sr-only"}>{result?.text}</p>
    </section>
  );
}
