"use client";

import { Sparkles } from "lucide-react";
import { RateCoach } from "@/features/rate-coach";
import { rideChatPath } from "@/shared/config";
import { BrandMark, ButtonLink } from "@/shared/ui";
import { statusText } from "../lib/texts";
import type { Insight } from "../model/types";
import { useT } from "@/shared/i18n";

const SO_FAR = "Kalau masih ada waktu, sisanya boleh dilanjutkan hari ini. Kalau tidak, tidak apa-apa.";

/** Ulasan: penilaian, yang bagus, dan tepat satu hal yang diperbaiki (BR-INS-07). */
export function CoachPanel({ insight: { id, date, assessment, text, status, rating } }: { insight: Insight }) {
  const t = useT();
  const waiting = statusText(t, status);
  return (
    <section aria-labelledby="judul-coach">
      <div className="surface flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3"><BrandMark /><h2 id="judul-coach" className="type-heading">{t("Kata coach")}</h2></div>
        <p className="max-w-prose text-base">{assessment?.soFar ? t(SO_FAR) : text.assessment}</p>
        <p className="max-w-prose text-base"><strong>{t("Yang bagus.")}</strong> {text.good}</p>
        <div className="well flex gap-3.5 rounded-control p-4">
          <span aria-hidden className="accent-fill grid size-10 shrink-0 place-items-center rounded-full"><Sparkles size={20} strokeWidth={2.2} /></span>
          <p className="max-w-prose min-w-0 text-base"><strong className="block">{t("Satu hal yang diperbaiki")}</strong>{text.improve}</p>
        </div>
        {waiting && <p className="text-base text-muted">{waiting}</p>}
        <ButtonLink variant="utama" href={rideChatPath(id, date)}>{t("Tanya coach soal ride ini")}</ButtonLink>
      </div>
      <div className="mt-3"><RateCoach targetType="insight" targetId={id} saved={rating} /></div>
    </section>
  );
}
