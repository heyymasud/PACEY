import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { ROUTES } from "@/shared/config";
import { INLINE_LINK_CLASS, LINK_CLASS, PageHeader, Panel, TITLE_CLASS } from "@/shared/ui";
import { getLanguage, pageTitle } from "@/shared/i18n-rsc";

export const privacyMetadata = pageTitle("Kebijakan privasi");

/** Perbarui tiap kali isi berubah. Hanya menyebut yang benar-benar berjalan di kode (brief kebijakan-privasi § 2). */
const EFFECTIVE_DATE = "25 Desember 2026";
const OPERATOR = "PT Hanasta Digital Indonesia";
const CONTACT_EMAIL = "hanastadigital@gmail.com";
const PROSE_LINK = `${INLINE_LINK_CLASS} font-medium wrap-anywhere`;

const SECTIONS = ["Siapa pengelolanya", "Data yang kami simpan", "Untuk apa", "Pihak lain", "Berapa lama disimpan", "Hakmu", "Keamanan dan cookie", "Bukan layanan medis", "Perubahan", "English summary"] as const;
const idOf = (title: string) => title.toLowerCase().replaceAll(" ", "-");

function Section({ title, lang, children }: { title: (typeof SECTIONS)[number]; lang?: string; children: ReactNode }) {
  return (
    <section id={idOf(title)} lang={lang} className="mt-10 flex flex-col gap-3">
      <h2 className="text-2xl leading-tight font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Contents() {
  return (
    <details className="group surface mt-5">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-card px-5 type-heading hover:underline focus-visible:-outline-offset-4">Daftar isi<ChevronDown aria-hidden size={24} className="shrink-0 group-open:rotate-180" /></summary>
      <ul className="px-5 pb-3">{SECTIONS.map((title) => <li key={title} lang={title === "English summary" ? "en" : undefined}><a href={`#${idOf(title)}`} className={LINK_CLASS}>{title}</a></li>)}</ul>
    </details>
  );
}

function Items({ children }: { children: ReactNode }) {
  return <ul className="flex list-disc flex-col gap-2 pl-5">{children}</ul>;
}

function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`} className={PROSE_LINK}>{CONTACT_EMAIL}</a>;
}

function EnglishSummary() {
  return (
    <Section title="English summary" lang="en">
      <p>
        PACEY is an invitation-only cycling coach run by {OPERATOR}. You agree to this policy before any training data is stored. The operator sees your email, join date and account status and can deactivate your account; the admin screen shows no training, health or chat data. With your permission it reads activities, heart rate, wellness data and zone settings from intervals.icu to assess
        your training and suggest sessions. You also give us your profile, food restrictions, training schedule and answers to six health questions; a risky answer locks the program until
        you confirm a doctor has cleared you. BMKG, the Indonesian weather agency, receives only your village code, and Open-Meteo (Switzerland) only your village coordinates rounded to about 1 km. We also store fatigue alerts, the kind of illness you report, program pauses, your conversations with the coach, what it remembers about you, your ratings, emergency symptoms you report, and the XP, tier, missions and badges worked out from your training, plus your avatar choice. For events you add we store the name, date, type, distance, climbing, water stations and a climb summary; a GPX route file is read once and neither the file nor its track is kept. We store summaries (including average heart rate per minute of each ride), not GPS tracks or raw heart rate streams, on a server in Indonesia, and access tokens are encrypted. A ride file you upload, which may contain a GPS track, is passed on to intervals.icu; we keep only its fingerprint so it isn’t sent twice. Cookies are used only for signing in, remembering your language and connecting intervals.icu.
      </p>
      <p>
        Your data is never sold, used for advertising or shown to other users, and we do not use it to train AI models ourselves. To plan and explain your week we send your goals, program phase and week, the weekday and role of any event that week, long ride day, available minutes per day and weekly
        training totals, and to review a ride we send its duration, distance, load, minutes per heart rate zone, how it felt, the planned session and result, notes about data quality and heat, other rides that day (part of day, duration) with the
        breaks between them, and one similar earlier ride (how many days ago, duration, distance, load), to Groq, OpenRouter and Google Gemini (United States; OpenRouter may forward requests to model hosts in other countries). For these two tasks we never send your name, email, age, weight,
        location, exact dates or times, sleep, heart rate values, food or health answers. When you message the coach, the same providers receive more, including health data: your message and recent conversation, what the coach remembers (such as injuries), age, sex, weight, bikes, allergies and food restrictions, whether you have a medical condition, goals, the date, type, distance and climbing of upcoming events (never their names), two weeks of your program and why it is paused, foods you can eat, your last five rides with dates, the ride you ask about, sleep, resting heart rate, fitness, fatigue, how you feel, today’s fatigue alert, your usual ride time, the current time, the weather and air quality. The “change session” button sends your reason, that session and the allowed replacement. We never send your name, email, date of birth, city or village, or individual health answers, and messages recognised as emergency symptoms are not sent to the AI. You can correct or delete what the coach remembers; earlier conversation is then no longer sent, but we cannot recall what providers already received. If you turn on notifications, the push service of your browser (Google, Apple, Mozilla or Microsoft) delivers them encrypted. We use free tiers, so these providers may store the requests and use them to improve their products or train their models.
      </p>
      <p>
        Chat older than 12 months is summarised by AI into coach memories and then deleted. You can disconnect intervals.icu in Profile, which stops fetching and keeps what is stored, or delete your account there, which closes it at once and erases your data within 30 days. PACEY is not a medical or emergency service
        and is not endorsed by intervals.icu. Contact: <ContactLink />
      </p>
    </Section>
  );
}

/** Kebijakan lengkapnya berbahasa Indonesia. Pembaca bahasa Inggris melihat ringkasannya dulu. */
export async function PrivacyPage() {
  const isEnglish = (await getLanguage()) === "en";
  return (
    <main className="mx-auto w-full max-w-160 px-5 pt-top-safe pb-16 text-base leading-relaxed wrap-anywhere">
      {isEnglish && (
        <div className="mb-12 border-b border-rule pb-12">
          <PageHeader back={ROUTES.login} title="Privacy policy" />
          <p className="text-muted">In effect since 25 December 2026. The full policy below is in Indonesian; this summary covers its main points.</p>
          <EnglishSummary />
        </div>
      )}
      <div lang="id">
      {isEnglish ? <><h2 className={TITLE_CLASS}>Kebijakan privasi</h2><p className="mt-1 mb-6 text-muted">Berlaku sejak {EFFECTIVE_DATE}</p></> : <PageHeader back={ROUTES.login} title="Kebijakan privasi" detail={`Berlaku sejak ${EFFECTIVE_DATE}`} />}

      <Panel title="Ringkasnya">
        <Items>
          <li>PACEY membaca data latihan dan kesehatanmu dari intervals.icu untuk menyusun saran bersepeda.</li>
          <li>Datamu tidak dijual, tidak dipakai untuk iklan, dan tidak terlihat oleh pengguna lain.</li>
          <li>Program, ulasan ride, dan obrolan dengan coach dibuat oleh penyedia AI di luar negeri. Obrolan memuat data kesehatanmu.</li>
          <li>PACEY bukan layanan medis.</li>
          <li>Kamu bisa menghapus akunmu sendiri di Profil, atau meminta salinan datamu, kapan saja.</li>
        </Items>
      </Panel>
      <Contents />

      <Section title="Siapa pengelolanya">
        <p>PACEY adalah aplikasi pelatih sepeda yang dikelola {OPERATOR}. Akun hanya bisa dibuat lewat tautan undangan dari pengelola; tidak ada pendaftaran umum. Pengelola melihat email, tanggal bergabung, dan status akunmu, dan bisa menonaktifkannya. Layar admin tidak menampilkan data latihan, kesehatan, atau obrolanmu.</p>
        <p>Kontak: <ContactLink /></p>
      </Section>

      <Section title="Data yang kami simpan">
        <Items>
          <li><strong>Akun:</strong> nama, email, kata sandi dalam bentuk hash, alamat IP dan jenis browser tiap sesi login, serta versi kebijakan yang kamu setujui dan waktunya.</li>
          <li><strong>Aktivitas:</strong> jenis, waktu mulai, durasi, jarak, elevasi, kecepatan rata-rata, beban latihan, sumber, nama perangkat, rasa ride yang kamu pilih, serta penilaian dan ulasannya.</li>
          <li><strong>Detak jantung:</strong> waktu per zona, rata-rata tiap menit, rata-rata dan tertinggi per ride, serta penanda kualitas rekaman. Rekaman rinci dibaca untuk menghitung ringkasan ini, lalu dibuang.</li>
          <li><strong>Kesehatan harian:</strong> tidur, detak jantung istirahat, berat badan, kebugaran, kelelahan, rasa badan yang kamu pilih saat check-in, dan jenis sakitnya bila kamu menjawabnya.</li>
          <li><strong>Profil:</strong> tahun lahir, jenis kelamin, berat, tinggi, kelurahan, sepeda, dan nama perangkat.</li>
          <li><strong>Makanan:</strong> alergi, vegetarian atau tidak, dan pantangan yang kamu tulis.</li>
          <li><strong>Cek kesehatan:</strong> jawabanmu atas enam pertanyaan kesehatan, hasilnya, dan tanggal kamu menyatakan sudah diizinkan dokter.</li>
          <li><strong>Rencana latihan:</strong> target, hari dan jam yang bisa dipakai gowes, program mingguan, laporannya, peringatan kelelahan, serta tanggal dan alasan jeda.</li>
          <li><strong>Coach:</strong> isi obrolan, usulan yang kamu setujui atau tolak, hal yang coach ingat tentang kamu, dan penilaianmu atas jawabannya. Gejala darurat yang kamu laporkan juga dicatat untuk mengunci program.</li>
          <li><strong>Progres:</strong> XP, tier, misi, dan lencana yang dihitung dari data latihanmu, serta pilihan avatarmu.</li>
          <li><strong>Event:</strong> nama, tanggal, jenis, jarak, elevasi, water station, dan ringkasan tanjakan event yang kamu catat. Dari file rute GPX hanya ringkasan ini yang disimpan; file dan jalur GPS-nya tidak.</li>
          <li><strong>Pengaturan:</strong> batas zona dan detak jantung maksimum.</li>
          <li><strong>Notifikasi:</strong> isi notifikasi, dan alamat push perangkatmu bila kamu menyalakannya.</li>
          <li><strong>Koneksi:</strong> ID intervals.icu, dan token akses yang disimpan terenkripsi.</li>
          <li><strong>Catatan teknis server:</strong> alamat IP dan halaman yang diminta, untuk keamanan dan mencari gangguan.</li>
        </Items>
        <p>Kami tidak meminta atau menyimpan jalur GPS. File ride yang kamu unggah sendiri, yang bisa memuat jalur GPS, diteruskan ke intervals.icu tanpa disimpan. Yang kami simpan hanya sidik filenya supaya tidak terkirim dua kali.</p>
      </Section>

      <Section title="Untuk apa">
        <p>Menampilkan kondisi tubuhmu, menilai latihan, dan menyusun saran sesi. Jawaban cek kesehatan dan laporan gejala darurat dipakai untuk mengunci program sampai kamu diizinkan dokter. Zona di intervals.icu hanya diubah setelah kamu menyetujuinya. File ride yang kamu unggah diteruskan ke intervals.icu; PACEY hanya menyimpan sidik jari filenya supaya tidak terkirim dua kali.</p>
        <p>Kami sendiri tidak memakai datamu untuk melatih model AI. Penyedia AI yang kami pakai mungkin melakukannya; lihat “Pihak lain”.</p>
      </Section>

      <Section title="Pihak lain">
        <Items>
          <li><strong>intervals.icu:</strong> sumber data, terhubung hanya atas izinmu.</li>
          <li><strong>BMKG:</strong> menerima kode kelurahanmu untuk prakiraan cuaca, tanpa nama atau identitas lain.</li>
          <li><strong>Open-Meteo</strong> (Swiss): menerima koordinat kelurahanmu yang dibulatkan sekitar 1 km untuk perkiraan kualitas udara, tanpa nama atau identitas lain.</li>
          <li><strong>Layanan push browsermu</strong> (Google, Apple, Mozilla, atau Microsoft): meneruskan notifikasi ke perangkatmu, hanya bila kamu menyalakannya. Isinya terenkripsi dan tanpa angka kesehatan.</li>
          <li><strong>Penyedia server:</strong> aplikasi dan database berjalan di server sewaan Hostinger di Indonesia.</li>
          <li>
            <strong>AI:</strong> Groq, OpenRouter, dan Google Gemini (Amerika Serikat) menyusun dan menjelaskan programmu, menulis ulasan ride, dan menjawab obrolan dengan coach. Untuk program, yang dikirim: target, fase dan minggu program, hari event minggu itu dan perannya (utama atau latihan), hari ride panjang, menit yang bisa dipakai per hari, dan ringkasan
            mingguan latihan (jumlah ride, menit, beban, dan batas beban). Untuk ulasan ride: durasi, jarak, menit per zona detak jantung, rasa ride, rencana sesi dan hasilnya, catatan
            tentang datanya (misalnya rekaman terputus, sensor pergelangan di MTB atau gravel, atau cuaca panas), serta ride lain di hari itu (pagi, siang, sore, atau malam, durasi, dan lama jedanya). Untuk keduanya tidak dikirim: nama, email, umur, berat, lokasi,
            tanggal dan jam persis, tidur, angka detak jantung, makanan, atau jawaban cek kesehatan.
          </li>
          <li>
            <strong>Obrolan dengan coach:</strong> penyedia AI yang sama menerima lebih banyak, termasuk data kesehatan, setiap kali kamu mengirim pesan: isi pesanmu dan obrolan terakhir, hal yang coach ingat
            (misalnya cedera), umur, jenis kelamin, berat, sepeda, alergi dan pantangan makanan, ada tidaknya kondisi medis, target, tanggal, jenis, jarak, dan elevasi event mendatang tanpa namanya, program dua minggu dan alasan jedanya, lima ride terakhir dengan tanggalnya, ride yang kamu
            tanyakan, tidur, detak jantung istirahat, kebugaran, kelelahan, rasa badan, peringatan kelelahan hari ini, nama makanan di stokmu atau yang boleh kamu makan, jam gowes biasamu, jam saat kamu mengirim pesan, serta cuaca dan kualitas udara hari ini dan besok. Tombol “Ganti sesi” mengirim alasan, sesi itu, dan pilihan gantinya. Tidak dikirim: nama, email, tanggal lahir,
            kota atau kelurahan, dan jawaban cek kesehatan satu per satu. Pesan yang dikenali sebagai gejala darurat tidak dikirim ke AI.
          </li>
          <li>
            <strong>Pemakaian oleh penyedia AI:</strong> kami memakai paket gratis, jadi penyedia dapat menyimpan isi permintaan dan memakainya untuk mengembangkan produk atau melatih model
            mereka. Di Google, isinya dapat dibaca peninjau manusia. OpenRouter meneruskan permintaan ke penyedia model yang bisa berada di negara lain.
          </li>
        </Items>
      </Section>

      <Section title="Berapa lama disimpan">
        <p>Selama akunmu ada, juga saat dinonaktifkan. Obrolan yang lebih lama dari 12 bulan diringkas oleh AI menjadi ingatan coach, lalu dihapus. Hal yang coach ingat bisa kamu koreksi atau hapus sendiri di layar Coach; setelah itu, obrolan sebelumnya tidak lagi dikirim ke AI, tetapi tetap terlihat olehmu. Yang sudah diterima penyedia AI tidak bisa kami tarik kembali. Bila koneksi intervals.icu diputus, pengambilan data berhenti, tetapi data yang sudah tersimpan tetap ada sampai akunmu dihapus. Setelah kamu menghapus akun, akunmu langsung tertutup dan semua datanya terhapus paling lama 30 hari; yang tersisa hanya catatan bahwa penghapusan itu pernah diminta dan selesai, serta hitungan pemakaian AI tanpa identitas.</p>
      </Section>

      <Section title="Hakmu">
        <p>Hapus akun dan putuskan koneksi intervals.icu sendiri di Profil. Menghapus akun juga menarik persetujuanmu.</p>
        <p>Minta melihat, memperbaiki, atau menyalin datamu lewat <ContactLink /></p>
        <p>Izin akses juga dapat dicabut di pengaturan intervals.icu.</p>
      </Section>

      <Section title="Keamanan dan cookie">
        <p>Semua lalu lintas memakai HTTPS dan data tiap pengguna dipisahkan di database. Cookie hanya dipakai untuk login, mengingat bahasa pilihanmu, dan menghubungkan intervals.icu; tidak ada cookie iklan atau pelacak.</p>
      </Section>

      <Section title="Bukan layanan medis">
        <p>Saran PACEY bukan diagnosis dan bukan pemantauan darurat. Bila kamu merasakan nyeri dada, pingsan, atau sesak napas, hentikan latihan dan cari pertolongan medis.</p>
      </Section>

      <Section title="Perubahan">
        <p>Tanggal di atas diperbarui tiap kali isi berubah. Bila perubahannya penting, kamu diminta menyetujuinya lagi sebelum memakai PACEY.</p>
        <p>PACEY bukan bagian dari intervals.icu dan tidak didukung olehnya.</p>
      </Section>

      </div>
      {!isEnglish && <div className="mt-12 border-t border-rule"><EnglishSummary /></div>}
    </main>
  );
}
