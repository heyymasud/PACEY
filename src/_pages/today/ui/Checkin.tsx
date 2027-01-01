"use client";

import { Activity, CircleHelp, CircleMinus, Droplets, type LucideIcon, Sun, Thermometer } from "lucide-react";
import { useRef, useState } from "react";
import type { Feeling, Illness, Today } from "@/entities/training-day";
import { RedFlagDialog } from "@/features/report-red-flag";
import { showToast } from "@/shared/lib";
import { ListRow, Sheet, TapChoice } from "@/shared/ui";
import { saveCheckin } from "../api/actions";
import { useT } from "@/shared/i18n";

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

/** Check-in pagi 1 tap, boleh dilewati dan bisa diganti (FR-DSB-05). "Sakit" membuka satu pertanyaan lagi di lembar (BR-SAF-05); jawabannya dan tombol darurat tetap terlihat di halaman. Pilihan langsung tampil, lalu kembali bila gagal tersimpan. */
export function Checkin({ saved, onSaved, onRedFlag }: { saved: Choice; onSaved: () => Promise<unknown>; /** null = sudah dilaporkan. */ onRedFlag: (() => Promise<unknown>) | null }) {
  const t = useT();
  /** Tap yang masuk saat simpan sebelumnya berjalan; yang terakhir dikirim sesudahnya, supaya "Pilek saja" tidak hilang. */
  const queued = useRef<Choice | null>(null);
  const saving = useRef(false);
  /** Pilihan yang belum terbaca ulang dari server. */
  const [picked, setPicked] = useState<Choice | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  /** Lembarnya sedang terbuka, terbaca juga setelah simpan selesai. */
  const asking = useRef(false);
  /** Kabar berhasil menunggu lembarnya tertutup, supaya tidak menutupi atau mendorong pilihan yang sedang ditanyakan. */
  const held = useRef<Result | null>(null);
  const chosen = picked ?? saved;
  const illnessLabel = ILLNESSES.find(({ value }) => value === chosen.illness)?.label;

  function announce(result: Result) {
    held.current = asking.current && !result.failed ? result : null;
    if (!held.current) showToast(result.text, result.failed ? { tone: "gagal" } : {});
  }

  function ask(isOpen: boolean) {
    asking.current = isOpen;
    setIsAsking(isOpen);
    if (!isOpen && held.current) announce(held.current);
  }

  async function save(choice: Choice & { feeling: Feeling }): Promise<Result> {
    try {
      await saveCheckin(choice);
    } catch (error) {
      return { text: error instanceof Error ? t(error.message) : t("Belum tersimpan. Coba lagi."), failed: true };
    }
    // Sudah tersimpan: gagal memuat ulang bukan gagal menyimpan.
    return onSaved().then(() => ({ text: t("Tercatat. Sesi hari ini mengikuti kondisimu."), failed: false }), () => ({ text: t("Tercatat, tetapi layar belum diperbarui. Muat ulang halaman."), failed: true, keepPicked: true }));
  }

  async function choose(feeling: Feeling, illness: Illness | null = null) {
    if (feeling !== "sakit" || illness !== null) held.current = null; // digantikan kabar jawaban ini
    ask(feeling === "sakit" && illness === null);
    if (feeling === chosen.feeling && illness === null) return; // tap ulang "Sakit" tidak menghapus jawaban lanjutannya
    const choice = { feeling, illness };
    setPicked(choice);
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
    if (outcome) announce(outcome);
  }

  return (
    <section aria-labelledby="judul-checkin" >
      <h2 id="judul-checkin" className="mb-3 type-heading">{t("Badanmu hari ini?")}</h2>
      <TapChoice options={FEELINGS} chosen={chosen.feeling} onChoose={(value) => choose(value)} />
      {chosen.feeling === "sakit" && (
        <div className="surface mt-4 divide-y divide-rule overflow-hidden">
          <ListRow icon={CircleHelp} label={t("Sakitnya seperti apa?")} detail={illnessLabel ? t(illnessLabel) : t("Belum dijawab, jadi hari ini istirahat dulu.")} onClick={() => ask(true)} />
          {onRedFlag && <div className="flex flex-col items-start gap-3 px-5 py-4"><p className="text-base">{t("Nyeri dada, mau pingsan, jantung tidak teratur, atau sesak?")}</p><RedFlagDialog onReported={onRedFlag} /></div>}
        </div>
      )}
      <Sheet open={isAsking} onClose={() => ask(false)} title={t("Sakitnya seperti apa?")} subtitle={t("Kalau tidak dijawab, hari ini istirahat dulu.")}>
        <TapChoice options={ILLNESSES} chosen={chosen.illness} onChoose={(value) => choose("sakit", value)} />
      </Sheet>
    </section>
  );
}
