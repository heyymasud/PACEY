// Fakta satu ride untuk obrolan "Tanya coach soal ride ini" (arsitektur § 3.4, NFR-PRV-02).
import type { Flag } from "../rules/compliance";
import type { InsightFacts } from "../rules/insight";
import type { ReviewText } from "../rules/review";

const describeGap = (minutes: number) => (minutes < 60 ? `${minutes} menit` : `${Math.floor(minutes / 60)} jam${minutes % 60 ? ` ${minutes % 60} menit` : ""}`);

/** Keterbatasan HR ditulis sistem di layar; AI cukup tahu zonanya tidak dinilai. */
const HR_LIMITS: Flag[] = ["hr_rusak", "tanpa_hr", "tanpa_zona", "mtb_pergelangan"];

/** Ulasan yang tampil di layar ikut dikirim, supaya jawaban coach tidak membantahnya. Isinya tertulis juga di /privasi. */
export function buildInsightPrompt(facts: InsightFacts, { assessment, good, improve }: ReviewText, extra: { cause: string | null; bike: { kind: string; weightKg: number | null } | null }): string {
  const { session, flags, ride, day } = facts;
  return JSON.stringify({
    label: session?.label ?? null,
    kesimpulan: { hasil: assessment, yang_bagus: good, saran: improve },
    rencana: session && { jenis: session.kind, menit: session.planMin, zona_target: session.zoneTarget, sesi_berat: session.hard },
    hasil_hari_itu: session && {
      menit: session.riddenMin, durasi_terpenuhi: session.durationOk, kurang_menit: session.durationOk ? 0 : Math.max(1, session.planMin - session.riddenMin),
      persen_di_zona_target: session.zonePct, zona_terpenuhi: session.zoneOk,
    },
    zona_dinilai: session ? session.zoneOk !== null : ride.zoneMin !== null && ride.recording === null,
    catatan: flags.filter((flag) => !HR_LIMITS.includes(flag)),
    ride_ini: { menit: ride.minutes, km: ride.km, menit_per_zona: ride.zoneMin && Object.fromEntries(ride.zoneMin.map((minutes, i) => [`zona_${i + 1}`, minutes])), rasa_ride: ride.rpe, sebab_berat: extra.cause, sepeda: extra.bike && { jenis: extra.bike.kind, bobot_kg: extra.bike.weightKg } },
    ...(ride.recording && ride.zoneMin && { rekaman_detak: { menit_terekam: ride.recording.recordedMin, menit_tidak_terbaca: ride.recording.missingMin, melonjak_tidak_wajar: ride.recording.isErratic } }),
    ride_hari_itu: day.map(({ isThis, part, minutes, gapMin, aboveZoneMin }) => ({
      waktu: part, menit: minutes, ride_ini: isThis, jeda_dari_ride_sebelumnya: gapMin === null ? null : describeGap(gapMin), menit_di_atas_zona_target: aboveZoneMin,
    })),
  });
}
