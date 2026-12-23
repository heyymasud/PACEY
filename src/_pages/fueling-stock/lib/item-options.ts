import { type FuelItem, formatGrams } from "@/entities/fuel-item";

/** Baris centang satu jenis, disaring kata kunci; yang ada di stok saat dimuat tampil di atas. */
export function itemOptions(items: FuelItem[], kind: FuelItem["kind"], query: string, needs: string[]) {
  const keyword = query.trim().toLowerCase();
  return items.filter((item) => item.kind === kind && item.name.toLowerCase().includes(keyword))
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .map(({ id, name, portionDesc, carbG, allowed }) => ({
      value: id, label: name,
      help: `${portionDesc} · ${formatGrams(carbG)} karbo${allowed ? "" : `. Tidak dipakai di rencana: belum dicek untuk ${needs.join(", ")}.`}`,
    }));
}

/** "22,5" → 22.5; kosong atau bukan angka → NaN, ditolak server dengan pesan di kolomnya. */
export const parseGrams = (text: string) => (text.trim() === "" ? Number.NaN : Number(text.replace(",", ".")));
