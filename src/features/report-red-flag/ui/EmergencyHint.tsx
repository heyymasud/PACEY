import { EXTERNAL_URLS } from "@/shared/config";
import { LINK_CLASS } from "@/shared/ui";

/** Nomor darurat sebelum laporan terkirim, supaya tetap ada saat koneksi gagal. */
export function EmergencyHint() {
  const className = `${LINK_CLASS} justify-center font-semibold`;
  return <p className="max-w-prose text-lg">Kalau berat atau memburuk, jangan tunggu: telepon <a href={EXTERNAL_URLS.emergency["112"]} className={className}>112</a> atau <a href={EXTERNAL_URLS.emergency["119"]} className={className}>119</a>.</p>;
}
