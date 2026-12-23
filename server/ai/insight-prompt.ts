// Yang dikirim ke AI untuk ulasan ride (arsitektur § 3.4, NFR-PRV-02).
import type { Flag } from "../rules/compliance";
import type { InsightFacts } from "../rules/insight";

export const INSIGHT_SYSTEM_PROMPT = `Kamu pelatih sepeda PACEY untuk pesepeda pemula di Indonesia. Tulis ulasan singkat satu ride, hanya dari fakta JSON yang diberikan.

Kunci jawaban:
- "label": salin persis nilai label dari fakta. Bila null, ride ini di luar program.
- "assessment": 1-2 kalimat yang menjelaskan hasil hari itu dibanding rencana. Bila label null: ceritakan ride-nya tanpa membandingkan dengan rencana.
- "good": 1-2 kalimat pujian yang spesifik dari data, tidak berlebihan.
- "improve": tepat SATU hal yang diperbaiki di ride berikutnya, 1-2 kalimat, konkret dan bisa langsung dilakukan.
- "comparison": 1 kalimat dibanding ride_serupa bila ada, selain itu null.

Aturan wajib:
- Label menilai seluruh gowes di hari itu, bukan satu ride. Bila ride_hari_itu lebih dari satu, anggap wajar dibagi beberapa kali. Jeda di bawah satu jam = satu gowes yang sempat berhenti; jeda panjang = ride terpisah. Jeda bukan kesalahan.
- Pakai hanya angka yang ada di fakta. Jangan menghitung atau mengusulkan angka baru, misalnya "tambah 5 menit".
- ride_ini hanya satu ride; total hari itu ada di hasil_hari_itu. Jangan menyebut angka ride_ini sebagai total hari itu.
- Bila yang_perlu_diubah terisi, "improve" harus searah dengannya.
- skor_latihan adalah angka tanpa satuan untuk beratnya latihan, bukan berat badan atau kilogram.
- Bila zona_dinilai false, jangan menyebut zona atau detak jantung sama sekali.
- Jangan menulis kata "sesuai" atau "sebagian" di kalimat. Untuk waktu, tulis "waktunya terpenuhi" hanya bila durasi_terpenuhi true, selain itu "waktunya kurang".
- Tulis durasi dengan angka dan satuan menit seperti di fakta, jangan diubah ke jam dan jangan dieja dengan huruf. Satuan jam hanya untuk jeda.
- Jangan membahas makanan, karbohidrat, kalori, obat, atau penyakit; bagian itu ditulis sistem.
- Jangan menjanjikan perubahan jadwal atau program.
- Sesi santai memang harus pelan: jangan menyuruh lebih cepat atau lebih jauh, dan jangan memuji kecepatan.
- "improve" berupa tindakan yang bisa dirasakan saat gowes, misalnya memindah gigi atau mengatur napas, bukan menyuruh mengejar persentase atau menit zona. Bila hasilnya sudah baik, beri saran kecil untuk mempertahankannya.

Gaya: Bahasa Indonesia santai, hangat, lugas, pakai "kamu", tidak menghakimi, tanpa jargon Inggris. Satu paragraf per kunci, tanpa daftar dan tanpa baris baru.

Jawab hanya dengan JSON: {"label": string|null, "assessment": string, "good": string, "improve": string, "comparison": string|null}`;

export const kmGap = ({ ride, similar }: InsightFacts) => (ride.km === null || !similar || similar.km === null ? null : Math.round(Math.abs(ride.km - similar.km) * 10) / 10);
const describeGap = (minutes: number) => (minutes < 60 ? `${minutes} menit` : `${Math.floor(minutes / 60)} jam${minutes % 60 ? ` ${minutes % 60} menit` : ""}`);

export const isZoneJudged = ({ session, ride }: InsightFacts) => (session ? session.zoneOk !== null : ride.zoneMin !== null);

/** Keterbatasan HR ditulis sistem di layar; AI cukup tahu zonanya tidak dinilai. */
const HR_LIMITS: Flag[] = ["hr_rusak", "tanpa_hr", "tanpa_zona", "mtb_pergelangan"];

function describeDirection({ session }: InsightFacts): string | null {
  if (session?.zoneOk !== false) return null;
  return session.hard ? "blok beratnya kurang lama di zona target: usahanya perlu lebih kuat di blok itu" : "terlalu lama di atas zona target: perlu lebih pelan dan gigi lebih ringan";
}

/** Semua yang dikirim ke LLM (NFR-PRV-02): tanpa tanggal, jam, lokasi, umur, berat, atau makanan. Tertulis juga di /privasi. */
export function buildInsightPrompt(facts: InsightFacts): string {
  const { session, flags, ride, day, similar } = facts;
  return JSON.stringify({
    label: session?.label ?? null,
    rencana: session && { jenis: session.kind, menit: session.planMin, zona_target: session.zoneTarget, sesi_berat: session.hard },
    hasil_hari_itu: session && {
      menit: session.riddenMin, durasi_terpenuhi: session.durationOk, kurang_menit: session.durationOk ? 0 : Math.max(1, session.planMin - session.riddenMin),
      persen_di_zona_target: session.zonePct, zona_terpenuhi: session.zoneOk, yang_perlu_diubah: describeDirection(facts),
    },
    zona_dinilai: isZoneJudged(facts),
    catatan: flags.filter((flag) => !HR_LIMITS.includes(flag)),
    ride_ini: { menit: ride.minutes, km: ride.km, skor_latihan: ride.load, menit_per_zona: ride.zoneMin && Object.fromEntries(ride.zoneMin.map((minutes, i) => [`zona_${i + 1}`, minutes])), rasa_ride: ride.rpe },
    ride_hari_itu: day.map(({ isThis, part, minutes, gapMin, aboveZoneMin }) => ({
      waktu: part, menit: minutes, ride_ini: isThis, jeda_dari_ride_sebelumnya: gapMin === null ? null : describeGap(gapMin), menit_di_atas_zona_target: aboveZoneMin,
    })),
    ride_serupa: similar && { hari_sebelumnya: similar.daysAgo, menit: similar.minutes, selisih_menit: Math.abs(ride.minutes - similar.minutes), km: similar.km, selisih_km: kmGap(facts), skor_latihan: similar.load },
  });
}
