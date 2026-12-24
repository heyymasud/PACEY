/** Tinggi kepala halaman dan nama hari yang menempel; pesan di baliknya dianggap tidak terbaca. */
const COVERED_PX = 124;

/** Pesan yang sedang dibaca dan jaraknya dari atas layar. */
export type Place = { id: string; top: number };
type Row = Place & { bottom: number };

/** Pesan teratas yang masih terbaca. */
export function findPlace(rows: Row[]): Place | null {
  const row = rows.find(({ bottom }) => bottom > COVERED_PX);
  return row ? { id: row.id, top: row.top } : null;
}

/** Tempat layar dibuka. Bendera merah selalu dari atas: blok 112/119 tidak boleh tergulir lewat, juga oleh posisi yang tersimpan. */
export function decideStart({ isRedFlagged, kept, ids }: { isRedFlagged: boolean; kept: Place | null; ids: string[] }): "atas" | "tersimpan" | "terbaru" {
  if (isRedFlagged) return "atas";
  return kept && ids.includes(kept.id) ? "tersimpan" : "terbaru";
}
