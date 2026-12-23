"use client";

import { Activity, CircleMinus, Droplets, type LucideIcon, Sun, Thermometer } from "lucide-react";
import { useRef, useState } from "react";
import type { Feeling, Illness, Today } from "@/entities/training-day";
import { RedFlagReport } from "@/features/report-red-flag";
import { LABEL_CLASS, TapChoice } from "@/shared/ui";
import { saveCheckin } from "../api/actions";

const FEELINGS: { value: Feeling; label: string; icon: LucideIcon }[] = [
  { value: "segar", label: "Segar", icon: Sun },
  { value: "biasa", label: "Biasa", icon: CircleMinus },
  { value: "pegal", label: "Pegal", icon: Activity },
  { value: "sakit", label: "Sakit", icon: Thermometer },
];

const ILLNESSES: { value: Illness; label: string; icon: LucideIcon }[] = [
  { value: "berat", label: "Demam, nyeri badan, atau batuk dada", icon: Thermometer },
  { value: "pilek", label: "Pilek saja", icon: Droplets },
];

type Choice = Pick<Today["body"], "feeling" | "illness">;
/** `keepPicked`: tersimpan, tetapi layar belum memuat ulang, jadi pilihannya tetap tampil. */
type Result = { text: string; failed: boolean; keepPicked?: boolean };

/** Check-in pagi 1 tap, boleh dilewati dan bisa diganti (FR-DSB-05). "Sakit" membuka satu pertanyaan lagi (BR-SAF-05). Pilihan langsung tampil, lalu kembali bila gagal tersimpan. */
export function Checkin({ saved, onSaved, onRedFlag }: { saved: Choice; onSaved: () => Promise<unknown>; /** null = sudah dilaporkan. */ onRedFlag: (() => Promise<unknown>) | null }) {
  /** Tap yang masuk saat simpan sebelumnya berjalan; yang terakhir dikirim sesudahnya, supaya "Pilek saja" tidak hilang. */
  const queued = useRef<Choice | null>(null);
  const saving = useRef(false);
  /** Pilihan yang belum terbaca ulang dari server. */
  const [picked, setPicked] = useState<Choice | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const chosen = picked ?? saved;

  async function save(choice: Choice & { feeling: Feeling }): Promise<Result> {
    try {
      await saveCheckin(choice);
    } catch (error) {
      return { text: error instanceof Error ? error.message : "Belum tersimpan. Coba lagi.", failed: true };
    }
    // Sudah tersimpan: gagal memuat ulang bukan gagal menyimpan.
    return onSaved().then(() => ({ text: "Tercatat. Sesi hari ini mengikuti kondisimu.", failed: false }), () => ({ text: "Tercatat, tetapi layar belum diperbarui. Muat ulang halaman.", failed: true, keepPicked: true }));
  }

  async function choose(feeling: Feeling, illness: Illness | null = null) {
    if (feeling === chosen.feeling && illness === null) return; // tap ulang "Sakit" tidak menghapus jawaban lanjutannya
    const choice = { feeling, illness };
    setPicked(choice);
    setResult(null);
    queued.current = choice;
    if (saving.current) return;
    saving.current = true;
    let outcome: Result | null = null;
    while (queued.current?.feeling) {
      const next = { ...queued.current, feeling: queued.current.feeling };
      queued.current = null;
      outcome = await save(next);
    }
    saving.current = false;
    if (!outcome?.keepPicked) setPicked(null); // yang tampil kembali yang tersimpan
    setResult(outcome);
  }

  return (
    <section aria-labelledby="judul-checkin" className="-mt-px border border-rule bg-field pt-3">
      <h2 id="judul-checkin" className={`px-4 pb-3 ${LABEL_CLASS}`}>Badanmu hari ini?</h2>
      <TapChoice options={FEELINGS} chosen={chosen.feeling} onChoose={(value) => choose(value)} />
      {chosen.feeling === "sakit" && (
        <div role="group" aria-labelledby="judul-sakit" className="border-t border-rule pt-3">
          <h3 id="judul-sakit" className="px-4 pb-3 text-lg font-semibold">Sakitnya seperti apa?</h3>
          <p className="px-4 pb-3 text-base text-muted">Kalau tidak dijawab, hari ini istirahat dulu.</p>
          <TapChoice options={ILLNESSES} chosen={chosen.illness} onChoose={(value) => choose("sakit", value)} />
          {onRedFlag && <div className="border-t border-rule px-4 py-3"><p className="mb-3 text-lg">Nyeri dada, mau pingsan, jantung tidak teratur, atau sesak?</p><RedFlagReport onReported={onRedFlag} /></div>}
        </div>
      )}
      <p role="status" className={result ? `border-t border-rule px-4 py-2 ${result.failed ? "text-danger" : "text-muted"}` : "sr-only"}>{result?.text}</p>
    </section>
  );
}
