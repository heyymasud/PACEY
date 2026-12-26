export type ToastAction = { label: string; onAction: () => void };
/** `info` = selesai, tetapi hasilnya belum seperti yang diharapkan. `gagal` menetap sampai ditutup; yang lain hilang sendiri. Teksnya sudah diterjemahkan pemanggil. */
export type Toast = { id: number; text: string; tone: "berhasil" | "info" | "gagal"; action?: ToastAction };

let current: Toast | null = null;
let lastId = 0;
const listeners = new Set<() => void>();
const publish = (next: Toast | null) => { current = next; listeners.forEach((notify) => notify()); };

/** Hasil aksi. Hanya satu toast pada satu waktu: yang baru menggantikan yang lama. */
export function showToast(text: string, options: Partial<Pick<Toast, "tone" | "action">> = {}): void {
  publish({ id: ++lastId, text, tone: "berhasil", ...options });
}
/** Tanpa `id`: apa pun yang sedang tampil. Dengan `id`: hanya bila masih toast itu. */
export function dismissToast(id = current?.id): void {
  if (current?.id === id) publish(null);
}
export const readToast = () => current;
export function subscribeToast(notify: () => void): () => void {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}
