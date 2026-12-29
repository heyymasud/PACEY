"use client";

import { BatteryLow, ChevronsUp, ChevronUp, CircleCheck, Feather, Flame, type LucideIcon, Mountain, Users } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { ASSESSMENT_LABELS } from "@/entities/assessment";
import { showToast } from "@/shared/lib";
import { Button, TapChoice } from "@/shared/ui";
import { saveCause, saveRpe } from "../api/insight-api";
import type { HeavyCause, Insight, Rpe } from "../model/types";
import { useT } from "@/shared/i18n";

const FEELS: { value: Rpe; label: string; icon: LucideIcon }[] = [
  { value: "ringan", label: "Ringan", icon: Feather },
  { value: "pas", label: "Pas", icon: CircleCheck },
  { value: "berat", label: "Berat", icon: ChevronUp },
  { value: "sangat_berat", label: "Sangat berat", icon: ChevronsUp },
];
const CAUSES: { value: HeavyCause; label: string; icon: LucideIcon }[] = [
  { value: "tanjakan", label: "Tanjakan", icon: Mountain },
  { value: "teman", label: "Ikut teman", icon: Users },
  { value: "semangat", label: "Lagi semangat", icon: Flame },
  { value: "capek", label: "Memang capek", icon: BatteryLow },
];
const labelOf = <V extends string>(options: { value: V; label: string }[], value: V) => options.find((option) => option.value === value)?.label ?? value;

/** Rasa ride 1 tap, lalu sebabnya bila terasa berat (FR-INS-04). Langsung tersimpan, bisa diganti, dan ulasannya ikut berubah di tempat. */
export function RideFeel({ insight, onSaved }: { insight: Insight; onSaved: (updated: Insight) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const { rpe, cause, canAskCause } = insight.ride;
  /** Tombol yang baru ditekan hilang: fokus papan ketik pindah ke bagiannya, bukan ke awal halaman. */
  const keepFocus = () => boxRef.current?.focus({ preventScroll: true });

  async function save(value: string, request: () => Promise<Insight>) {
    if (picked) return;
    setPicked(value);
    try {
      const updated = await request();
      const next = updated.assessment;
      const isChanged = next && !next.soFar && next.label !== insight.assessment?.label;
      onSaved(updated);
      setIsEditing(false);
      keepFocus();
      showToast(isChanged ? t("Tercatat. Penilaian berubah menjadi {text}.", { text: t(ASSESSMENT_LABELS[next.label].text) }) : t("Tercatat."));
    } catch (error) {
      showToast(error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), { tone: "gagal", action: { label: t("Coba lagi"), onAction: () => void save(value, request) } });
    }
    setPicked(null);
  }
  const edit = (next: boolean) => { setIsEditing(next); keepFocus(); };
  const chooseRpe = (value: Rpe) => (value === rpe ? edit(false) : void save(value, () => saveRpe(insight.id, value)));

  const box = (content: ReactNode) => <div ref={boxRef} tabIndex={-1} className="outline-none">{content}</div>;
  if (rpe === null || isEditing) {
    return box(
      <section aria-labelledby="judul-rasa">
        <h2 id="judul-rasa" className="mb-3 type-heading">{t("Rasanya bagaimana?")}</h2>
        <TapChoice options={FEELS} chosen={(picked as Rpe | null) ?? rpe} onChoose={chooseRpe} />
      </section>,
    );
  }
  return box(
    <section aria-label={t("Rasa ride")}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <p className="text-base">{t("Rasanya:")} <strong>{t(labelOf(FEELS, rpe))}</strong>{cause && ` · ${t(labelOf(CAUSES, cause))}`}</p>
        <Button variant="teks" onClick={() => edit(true)} aria-label={t("Ubah rasa ride")}>{t("Ubah")}</Button>
      </div>
      {canAskCause && cause === null && (
        <div className="mt-3">
          <h2 className="type-heading">{t("Yang bikin berat apa?")}</h2>
          <p className="mt-1 mb-3 text-base text-muted">{t("Boleh dilewati. Jawabanmu dipakai coach untuk ulasan ini dan ride berikutnya.")}</p>
          <TapChoice options={CAUSES} chosen={picked as HeavyCause | null} onChoose={(value) => void save(value, () => saveCause(insight.id, value))} />
        </div>
      )}
    </section>,
  );
}
