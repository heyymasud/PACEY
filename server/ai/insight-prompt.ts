// Yang dikirim ke AI untuk ulasan ride (arsitektur § 3.4, NFR-PRV-02).
import type { Flag } from "../rules/compliance";
import { type InsightFacts, templateInsight } from "../rules/insight";
import { describeStyle, type Voice } from "./voice";

export const buildInsightSystem = (voice: Voice) => `Kamu pelatih sepeda PACEY untuk pesepeda pemula di Indonesia. Mesin aturan sudah menilai ride ini; hasil, pujian, dan sarannya ada di "kesimpulan" dan pasti benar. Tugasmu menceritakannya ulang dan menyambungkannya dengan data ride ini, tanpa mengubah maknanya.

Kunci jawaban:
- "label": salin persis nilai label dari fakta (boleh null).
- "assessment": 1-2 kalimat. Maknanya sama dengan kesimpulan.hasil, ditambah angka yang mendukung.
- "good": 1-2 kalimat. Kembangkan kesimpulan.yang_bagus dengan satu data yang membuktikannya.
- "improve": 1-2 kalimat. Satu saran saja, yaitu kesimpulan.saran, ditambah cara melakukannya atau apa yang akan terasa. Jangan mengganti sarannya.

Contoh isi, jangan disalin (gaya bahasanya ikut baris Gaya di bawah):
{"label":"sebagian","assessment":"Waktu gowesmu 50 menit, sudah memenuhi rencana. Tapi 22 menit di antaranya terlalu berat untuk hari santai.","good":"Kamu menjalani 50 menit itu sampai selesai. Kebiasaan ini yang membuat badanmu makin kuat.","improve":"Di sesi santai berikutnya, pindah ke gigi ringan sebelum kakimu terasa berat. Kalau masih bisa ngobrol tanpa terengah, berarti sudah pas."}

Aturan:
- Pakai hanya angka yang ada di fakta, dengan satuannya. Jangan menghitung angka baru. Tulis dengan angka, bukan huruf; durasi dalam menit, jam hanya untuk jeda.
- hasil_hari_itu adalah total semua ride hari itu; ride_ini hanya satu ride. Jangan tertukar. Bila ride_hari_itu lebih dari satu, itu wajar dan bukan kesalahan. Jeda di bawah satu jam berarti satu gowes yang sempat berhenti.
- Bila label bukan "sesuai", jangan menulis kata "sesuai". Jangan menulis "sebagian" sebagai penilaian.
- Bila durasi_terpenuhi true, jangan menulis waktunya kurang, walau menitnya sedikit di bawah rencana. Bila false, jangan menulis terpenuhi atau tercapai.
- Bila zona_dinilai false, jangan menilai zona atau detak jantung. Saran memasang sensor boleh diteruskan. Tanpa rekaman_detak, jangan menyebutnya sama sekali.
- Bila rekaman_detak ada, detaknya tidak terekam dengan baik. Di assessment, ceritakan menit_per_zona dan sebut bahwa itu dari menit yang terekam. Bila zona_dinilai false, jangan menyebut zona target dan jangan menilai zonanya santai, berat, atau terlalu lama. Jangan menyimpulkan seluruh ride, dan jangan menebak detak di menit_tidak_terbaca.
- Bila label null, ride ini di luar program: jangan menyebut rencana atau target.
- Tulis "ride ini" atau "hari itu", bukan "hari ini", "tadi", atau "kemarin".
- Jangan menyimpulkan yang tidak ada di fakta, misalnya stamina, kebugaran, tanjakan, atau kestabilan kayuhan. Jangan memuji kecepatan.
- Jangan membahas makanan, minuman, obat, penyakit, atau perubahan jadwal dan program.

Gaya: ${describeStyle(voice)}. Tidak menghakimi, tanpa istilah teknis yang sulit. Satu paragraf per kunci, tanpa daftar.

Jawab hanya dengan JSON: {"label": string|null, "assessment": string, "good": string, "improve": string}`;

const describeGap = (minutes: number) => (minutes < 60 ? `${minutes} menit` : `${Math.floor(minutes / 60)} jam${minutes % 60 ? ` ${minutes % 60} menit` : ""}`);

export const isZoneJudged = ({ session, ride }: InsightFacts) => (session ? session.zoneOk !== null : ride.zoneMin !== null && ride.recording === null);
/** Rekaman rusak: zona dari bagian yang terekam boleh diceritakan, tidak dinilai (BR-INS-06). */
export const isZoneTold = ({ ride }: InsightFacts) => ride.recording !== null && ride.zoneMin !== null;

/** Keterbatasan HR ditulis sistem di layar; AI cukup tahu zonanya tidak dinilai. */
const HR_LIMITS: Flag[] = ["hr_rusak", "tanpa_hr", "tanpa_zona", "mtb_pergelangan"];

/** Semua yang dikirim ke LLM (NFR-PRV-02): tanpa tanggal, jam, lokasi, umur, berat, atau makanan. Tertulis juga di /privasi. */
export function buildInsightPrompt(facts: InsightFacts): string {
  const { session, flags, ride, day } = facts;
  const { assessment, good, improve } = templateInsight(facts);
  return JSON.stringify({
    label: session?.label ?? null,
    kesimpulan: { hasil: assessment, yang_bagus: good, saran: improve },
    rencana: session && { jenis: session.kind, menit: session.planMin, zona_target: session.zoneTarget, sesi_berat: session.hard },
    hasil_hari_itu: session && {
      menit: session.riddenMin, durasi_terpenuhi: session.durationOk, kurang_menit: session.durationOk ? 0 : Math.max(1, session.planMin - session.riddenMin),
      persen_di_zona_target: session.zonePct, zona_terpenuhi: session.zoneOk,
    },
    zona_dinilai: isZoneJudged(facts),
    catatan: flags.filter((flag) => !HR_LIMITS.includes(flag)),
    ride_ini: { menit: ride.minutes, km: ride.km, menit_per_zona: ride.zoneMin && Object.fromEntries(ride.zoneMin.map((minutes, i) => [`zona_${i + 1}`, minutes])), rasa_ride: ride.rpe },
    ...(ride.recording && isZoneTold(facts) && { rekaman_detak: { menit_terekam: ride.recording.recordedMin, menit_tidak_terbaca: ride.recording.missingMin, melonjak_tidak_wajar: ride.recording.isErratic } }),
    ride_hari_itu: day.map(({ isThis, part, minutes, gapMin, aboveZoneMin }) => ({
      waktu: part, menit: minutes, ride_ini: isThis, jeda_dari_ride_sebelumnya: gapMin === null ? null : describeGap(gapMin), menit_di_atas_zona_target: aboveZoneMin,
    })),
  });
}
