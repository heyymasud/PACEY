"use client";

import { Activity, CircleMinus, type LucideIcon, Sun, Thermometer } from "lucide-react";
import { useState } from "react";
import type { Feeling } from "@/entities/training-day";
import { LABEL_CLASS } from "@/shared/ui";
import { saveCheckin } from "../api/actions";

const FEELINGS: { value: Feeling; label: string; icon: LucideIcon }[] = [
  { value: "segar", label: "Segar", icon: Sun },
  { value: "biasa", label: "Biasa", icon: CircleMinus },
  { value: "pegal", label: "Pegal", icon: Activity },
  { value: "sakit", label: "Sakit", icon: Thermometer },
];

type Result = { text: string; failed: boolean };

/** Check-in pagi 1 tap, boleh dilewati dan bisa diganti (FR-DSB-05). Pilihan langsung tampil, lalu kembali bila gagal tersimpan. */
export function Checkin({ feeling, onSaved }: { feeling: Feeling | null; onSaved: () => Promise<unknown> }) {
  const [pending, setPending] = useState(false);
  /** Pilihan yang belum terbaca ulang dari server. */
  const [picked, setPicked] = useState<Feeling | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const chosen = picked ?? feeling;

  async function choose(value: Feeling) {
    if (pending) return;
    const previous = picked;
    setPending(true);
    setPicked(value);
    setResult(null);
    try {
      await saveCheckin(value);
      // Sudah tersimpan: gagal memuat ulang bukan gagal menyimpan, jadi pilihannya tetap tampil.
      const refreshed = await onSaved().then(() => true, () => false);
      if (refreshed) setPicked(null);
      setResult(refreshed ? { text: "Tercatat.", failed: false } : { text: "Tercatat, tetapi layar belum diperbarui. Muat ulang halaman.", failed: true });
    } catch (error) {
      setPicked(previous);
      setResult({ text: error instanceof Error ? error.message : "Belum tersimpan. Coba lagi.", failed: true });
    }
    setPending(false);
  }

  return (
    <section aria-labelledby="judul-checkin" className="-mt-px border border-rule bg-field pt-3">
      <h2 id="judul-checkin" className={`px-4 pb-3 ${LABEL_CLASS}`}>Badanmu hari ini?</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-px border-t border-rule bg-rule">
        {FEELINGS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={chosen === value}
            onClick={() => choose(value)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 bg-field px-1 py-2 text-base font-semibold hover:underline focus-visible:-outline-offset-4 aria-pressed:bg-ink aria-pressed:text-ground aria-pressed:focus-visible:outline-ground"
          >
            <Icon aria-hidden size={22} />{label}
          </button>
        ))}
      </div>
      <p role="status" className={result ? `border-t border-rule px-4 py-2 ${result.failed ? "text-danger" : "text-muted"}` : "sr-only"}>{result?.text}</p>
    </section>
  );
}
