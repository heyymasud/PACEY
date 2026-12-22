import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";

type FormActionsProps = { submitLabel: string; pending: boolean; message: string | null; onCancel?: () => void };

/** Kaki formulir: galat umum tepat di atas tombol kirim, lalu batal bila ada. */
export function FormActions({ submitLabel, pending, message, onCancel }: FormActionsProps) {
  return (
    <div className="flex flex-col gap-4">
      {message && <StatusBanner tone="galat" title="Belum tersimpan">{message}</StatusBanner>}
      <Button type="submit" variant="utama" pendingLabel={pending && "Menyimpan…"}>{submitLabel}</Button>
      {onCancel && <Button onClick={onCancel} disabled={pending}>Batal</Button>}
    </div>
  );
}
