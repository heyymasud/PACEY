"use client";

import { Sparkles } from "lucide-react";
import { RateCoach } from "@/features/rate-coach";
import { rideChatPath } from "@/shared/config";
import { BrandMark, ButtonLink } from "@/shared/ui";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

/** Ulasan: penilaian, yang bagus, dan tepat satu saran (BR-INS-07). */
export function CoachPanel({ insight: { id, date, assessment, text, rating } }: { insight: Insight }) {
  const t = useT();
  const isGood = !assessment || assessment.label === "sesuai";
  return (
    <section aria-labelledby="judul-coach">
      <div className="surface flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <BrandMark />
          <div className="min-w-0 grow basis-40"><h2 id="judul-coach" className="type-heading">{t("Kata coach")}</h2><p className="text-sm text-muted">{t("Disusun otomatis dari data ride-mu")}</p></div>
        </div>
        <p className="max-w-prose text-base">{text.assessment}</p>
        <p className="max-w-prose text-base"><strong>{t("Yang bagus.")}</strong> {text.good}</p>
        <div className="well flex flex-col gap-3 rounded-control p-4">
          <h3 className="flex flex-wrap items-center gap-3 text-base font-bold"><span aria-hidden className="accent-fill grid size-10 shrink-0 place-items-center rounded-full"><Sparkles size={20} strokeWidth={2.2} /></span><span className="min-w-0 grow basis-40">{isGood ? t("Untuk ride berikutnya") : t("Satu hal yang diperbaiki")}</span></h3>
          <p className="max-w-prose text-base">{text.improve}</p>
        </div>
        <ButtonLink href={rideChatPath(id, date)}>{t("Tanya coach soal ride ini")}</ButtonLink>
      </div>
      <div className="mt-3"><RateCoach targetType="insight" targetId={id} saved={rating} /></div>
    </section>
  );
}
