import { Check, CircleDashed, HeartPulse, Minus } from "lucide-react";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Badge, Button, DataField, Panel, StatusBanner, TextField, TITLE_CLASS } from "@/shared/ui";
import { PickerExamples } from "./PickerExamples";
import { ChoiceExamples } from "./ChoiceExamples";
import { LayerExamples } from "./LayerExamples";
import { pageTitle } from "@/shared/i18n-rsc";

export const componentGalleryMetadata = pageTitle("Komponen");

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 flex flex-col gap-4">
      <h2 className="text-2xl leading-tight font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

/** Contoh `shared/ui` untuk pemeriksaan desain (brief komponen-dasar). Semua angka di sini contoh; tidak ada di produksi. */
export function ComponentGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <h1 className={`wrap-anywhere ${TITLE_CLASS}`}>Komponen</h1>
      <p className="mt-2 max-w-prose text-lg text-muted">Contoh komponen dasar dengan data karangan.</p>

      <Example title="Field data">
        <div className="well grid gap-4 rounded-card px-5 py-4 sm:grid-cols-2">
          <DataField label="Kebugaran" value="42" info={{ term: "CTL", text: "Rata-rata beban latihanmu sekitar 42 hari terakhir. Makin tinggi, makin terbiasa tubuhmu dengan latihan." }} />
          <DataField label="Kesegaran" value="-12" unit="%" info={{ term: "Form %", text: "Selisih kebugaran dan kelelahan. Minus berarti tubuhmu masih menyerap latihan." }} />
          <DataField label="Detak istirahat" value="54" unit="bpm" />
          <DataField label="Tidur" value={null} emptyText="Data tidur belum masuk" />
        </div>
      </Example>

      <Example title="Panel">
        <div className="flex flex-col gap-5">
          <Panel title="Endurance 90 menit"><p>Jaga napas tetap ringan. Kalau masih bisa ngobrol, kamu di zona yang benar.</p></Panel>
          <Panel><p>Jarak antar kartu diatur pembungkusnya.</p></Panel>
        </div>
      </Example>

      <Example title="Lapisan dan daftar"><LayerExamples /></Example>

      <Example title="Label status">
        <div className="flex flex-wrap gap-2">
          <Badge icon={Check} strong>Sesuai</Badge>
          <Badge icon={CircleDashed}>Sebagian</Badge>
          <Badge icon={Minus}>Belum sesuai</Badge>
          <Badge icon={HeartPulse}>Zona 2 Santai</Badge>
        </div>
      </Example>

      <Example title="Banner status">
        <StatusBanner tone="info" title="Hubungkan intervals.icu" action={<Button>Hubungkan</Button>}>Ride barumu belum bisa masuk sebelum akunnya terhubung.</StatusBanner>
        <StatusBanner tone="perhatian" title="Perhatian">Detak istirahatmu naik dua hari berturut. Sesi hari ini dibuat lebih ringan.</StatusBanner>
        <StatusBanner tone="terkunci" title="Program dikunci dulu">Konsultasikan ke dokter sebelum mulai latihan.</StatusBanner>
        <StatusBanner tone="istirahat" title="Istirahat">Tubuhmu belum pulih. Hari ini tidak ada sesi.</StatusBanner>
        <StatusBanner tone="bahaya" title="Bendera merah" action={<Button>Lihat nomor darurat</Button>}>Berhenti berlatih dan hubungi dokter.</StatusBanner>
        <StatusBanner tone="galat" title="Gagal memuat">Periksa koneksi lalu coba lagi.</StatusBanner>
      </Example>

      <Example title="Field isian">
        <div>
          <TextField label="Berat badan" name="weight" inputMode="decimal" defaultValue="68" help="Dalam kilogram." />
          <TextField label="Tahun lahir" name="birthYear" inputMode="numeric" defaultValue="19" error="Isi empat angka, misalnya 1990." />
          <PickerExamples />
        </div>
        <ChoiceExamples />
      </Example>

      <Example title="Tombol">
        <Button variant="utama">Mulai</Button>
        <div className="flex flex-wrap items-center gap-4">
          <Button>Geser sesi</Button>
          <Button disabled>Tidak tersedia</Button>
          <Button pendingLabel="Menyimpan…">Simpan</Button>
          <Button variant="teks">Lihat detail</Button>
        </div>
      </Example>
    </>
  );
}
