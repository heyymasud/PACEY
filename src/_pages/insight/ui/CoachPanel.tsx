import { RateCoach } from "@/features/rate-coach";
import { rideChatPath } from "@/shared/config";
import { BrandMark, ButtonLink } from "@/shared/ui";
import { statusText } from "../lib/texts";
import type { Insight } from "../model/types";

const SO_FAR = "Kalau masih ada waktu, sisanya boleh dilanjutkan hari ini. Kalau tidak, tidak apa-apa.";

/** Ulasan: penilaian, yang bagus, dan tepat satu hal yang diperbaiki (BR-INS-07). */
export function CoachPanel({ insight: { id, date, assessment, text, status, rating } }: { insight: Insight }) {
  const waiting = statusText(status);
  return (
    <section aria-labelledby="judul-coach">
      <div className="surface flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3"><BrandMark /><h2 id="judul-coach" className="type-heading">Kata coach</h2></div>
        <p className="max-w-prose text-lg">{assessment?.soFar ? SO_FAR : text.assessment}</p>
        <p className="max-w-prose text-lg"><strong>Yang bagus.</strong> {text.good}</p>
        <p className="max-w-prose text-lg"><strong>Satu hal yang diperbaiki.</strong> {text.improve}</p>
        {waiting && <p className="text-base text-muted">{waiting}</p>}
        <ButtonLink variant="utama" href={rideChatPath(id, date)}>Tanya coach soal ride ini</ButtonLink>
      </div>
      <div className="mt-3"><RateCoach targetType="insight" targetId={id} saved={rating} /></div>
    </section>
  );
}
