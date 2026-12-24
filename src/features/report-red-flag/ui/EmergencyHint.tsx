import { EmergencyNumbers } from "./EmergencyNumbers";

/** Nomor darurat sebelum laporan terkirim, supaya tetap ada saat koneksi gagal. */
export function EmergencyHint() {
  return (
    <div className="w-full">
      <p className="mb-3 max-w-prose text-lg font-semibold">Kalau berat atau memburuk, telepon sekarang.</p>
      <EmergencyNumbers compact />
    </div>
  );
}
