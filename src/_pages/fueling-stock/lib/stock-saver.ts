export type SaveStatus = { text: string; failed: boolean };

type Options = { initial: string[]; save: (ids: string[]) => Promise<unknown>; onStock: (ids: string[]) => void; onStatus: (status: SaveStatus) => void };

/** Pilihan langsung tampil dan disimpan berurutan; yang gagal kembali ke stok terakhir yang tersimpan. */
export function createStockSaver({ initial, save, onStock, onStatus }: Options) {
  let saved = initial;
  let latest = initial;
  let queue = Promise.resolve(true);

  /** Fungsi dihitung dari pilihan terbaru, bukan dari yang tampil saat tombol ditekan. Hasil: false = gagal disimpan. */
  return function change(next: string[] | ((latest: string[]) => string[])): Promise<boolean> {
    const ids = typeof next === "function" ? next(latest) : next;
    latest = ids;
    onStock(ids);
    queue = queue.then(async () => {
      if (latest !== ids) return true; // sudah ada pilihan yang lebih baru; daftar selalu dikirim utuh
      try {
        await save(ids);
        saved = ids;
        if (latest === ids) onStatus({ text: "Tersimpan.", failed: false });
        return true;
      } catch (error) {
        if (latest !== ids) return true;
        latest = saved;
        onStock(saved);
        onStatus({ text: error instanceof Error ? error.message : "Belum tersimpan. Coba lagi.", failed: true });
        return false;
      }
    });
    return queue;
  };
}
