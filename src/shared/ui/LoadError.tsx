import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";

/** Isi layar gagal dimuat: pesan dan jalan mencoba lagi. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <StatusBanner tone="galat" title="Belum bisa dibuka" action={<Button onClick={onRetry}>Coba lagi</Button>}>{message}</StatusBanner>;
}
