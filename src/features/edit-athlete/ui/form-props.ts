/** Kontrak semua formulir data pengguna: dipakai apa adanya di onboarding dan Pengaturan. */
export type FormProps<Initial, Data> = {
  initial: Initial | null;
  submitLabel: string;
  onSave: (data: Data) => Promise<unknown>;
  onCancel?: () => void;
};
