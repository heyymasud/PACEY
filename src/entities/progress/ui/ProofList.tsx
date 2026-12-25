"use client";

import { ArrowRight, Info } from "lucide-react";
import { type T, useT } from "@/shared/i18n";
import { Badge, InfoTip } from "@/shared/ui";
import type { Proof, ProofKind, ProofSet } from "../model/types";

const NAMES: Record<ProofKind, string> = { kebugaran: "Kebugaran", hr_istirahat: "Detak istirahat", berat: "Berat badan", kecepatan: "Kecepatan di detak yang sama" };
const UNITS: Record<ProofKind, string | null> = { kebugaran: null, hr_istirahat: "bpm", berat: "kg", kecepatan: "km/jam" };
const INFO: Record<ProofKind, { term: string; text: string }> = {
  kebugaran: { term: "CTL", text: "Rata-rata beban latihan sekitar enam minggu. Naik pelan berarti badanmu makin siap." },
  hr_istirahat: { term: "Resting HR", text: "Rata-rata detak jantung saat istirahat dalam seminggu." },
  berat: { term: "Rata-rata seminggu", text: "Berat harian naik turun karena air dan makanan, jadi yang dibandingkan rata-ratanya." },
  kecepatan: { term: "Perkiraan", text: "Dibandingkan dari ride jalan raya dengan rata-rata detak yang mirip. Angin dan medan ikut berpengaruh, jadi anggap ini gambaran kasar." },
};
/** Artinya dalam satu kalimat; tanpa menakut-nakuti dan tanpa diagnosis. */
const MEANINGS: Record<ProofKind, Record<Proof["trend"], string>> = {
  kebugaran: { naik: "Badanmu makin siap untuk ride yang lebih lama.", tetap: "Kebugaranmu terjaga.", turun: "Wajar setelah minggu ringan atau jeda, dan bisa naik lagi pelan-pelan." },
  hr_istirahat: { naik: "Bisa karena kurang tidur, lelah, atau cuaca panas.", tetap: "Stabil.", turun: "Sering jadi tanda badan makin terbiasa berlatih." },
  berat: { naik: "Naik sedikit itu biasa. Lihat arahnya beberapa bulan.", tetap: "Stabil.", turun: "Sejalan dengan targetmu." },
  kecepatan: { naik: "Dengan usaha yang mirip, kamu kini lebih cepat.", tetap: "Kurang lebih sama.", turun: "Bisa karena angin, medan, atau lelah." },
};

function ProofItem({ proof: { kind, from, to, trend, bpm } }: { proof: Proof }) {
  const t = useT();
  const unit = UNITS[kind];
  const number = (value: number) => value.toLocaleString(t.locale);
  return (
    <li className="border-rule py-3 not-first:border-t first:pt-0">
      <InfoTip heading="h3" label={t(NAMES[kind])} term={t(INFO[kind].term)}>{t(INFO[kind].text)}</InfoTip>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-2xl font-bold tracking-tight">
        {number(from)}<ArrowRight aria-hidden size={22} className="shrink-0" /><span className="sr-only">{t("menjadi")}</span><span>{number(to)}{unit && <span className="text-sm font-semibold tracking-normal text-muted">{" "}{t(unit)}</span>}</span>
        {kind === "kecepatan" && <span className="tracking-normal"><Badge icon={Info}>{t("Perkiraan")}</Badge></span>}
      </p>
      <p className="mt-1 max-w-prose text-base">{t(MEANINGS[kind][trend])}{bpm !== null && ` ${t("Dibandingkan di sekitar {bpm} bpm.", { bpm })}`}</p>
    </li>
  );
}

const list = (t: T, kinds: ProofKind[]) => new Intl.ListFormat(t.locale, { type: "conjunction" }).format(kinds.map((kind) => t(NAMES[kind]).toLowerCase()));

/** Bukti progres dari data asli (FR-GAM-05). Ukuran yang datanya kurang disebut, tanpa klaim (BR-GAM-08). */
export function ProofList({ proof: { proofs, missing } }: { proof: ProofSet }) {
  const t = useT();
  return (
    <>
      {proofs.length > 0 && <ul>{proofs.map((proof) => <ProofItem key={proof.kind} proof={proof} />)}</ul>}
      {missing.length > 0 && <p className={`max-w-prose text-base text-muted ${proofs.length > 0 ? "border-t border-rule pt-3" : ""}`}>{t("Datanya belum cukup untuk {list}. Tiap ukuran perlu minimal 4 minggu data.", { list: list(t, missing) })}</p>}
    </>
  );
}
