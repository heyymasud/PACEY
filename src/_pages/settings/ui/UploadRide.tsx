"use client";

import { type ReactNode, useState } from "react";
import type { Connection } from "@/entities/athlete";
import { showToast, useSubmit } from "@/shared/lib";
import { FileField, FormActions } from "@/shared/ui";
import { uploadRide } from "../api/upload-api";
import { type T, useT } from "@/shared/i18n";

const MAX_BYTES = 25 * 1024 * 1024;

/** Dicek dulu di sini supaya file besar tidak sempat dikirim; server memeriksa lagi dari isinya. */
function checkFile(t: T, file: File | null): string | null {
  if (!file) return t("Pilih file FIT atau GPX dulu.");
  if (file.size === 0) return t("File ini kosong. Pilih file lain.");
  if (file.size > MAX_BYTES) return t("File ini lebih dari 25 MB. Pilih file satu ride saja.");
  return /\.(?:fit|gpx)$/i.test(file.name) ? null : t("File ini bukan FIT atau GPX. Ekspor lagi dari aplikasi jam atau bike computer-mu.");
}

type UploadRideProps = { connection: Connection; /** Tombol atau tautan untuk menghubungkan (ulang) intervals.icu. */ connect: ReactNode; /** Filenya sudah diterima: tutup lembarnya. */ onDone: () => void };

/** Unggah satu file ride (FR-DAT-07, UF-15): diteruskan ke intervals.icu, filenya tidak disimpan. */
export function UploadRide({ connection, connect, onDone }: UploadRideProps) {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    const found = checkFile(t, file);
    setProblem(found);
    if (!file || found) return;
    const { duplicate } = await uploadRide(file);
    onDone();
    if (duplicate) showToast(t("File ini sudah pernah diunggah. Tidak ada yang dikirim ulang."), { tone: "info" });
    else showToast(t("File terkirim. Ride-mu muncul di Hari ini setelah selesai dibaca."));
  });
  if (connection.status !== "terhubung") return <div className="flex flex-col items-start gap-4"><p className="max-w-prose text-base">{t("Hubungkan intervals.icu dulu supaya file-mu bisa diteruskan ke sana.")}</p>{connect}</div>;
  if (!connection.canUpload) return <div className="flex flex-col items-start gap-4"><p className="max-w-prose text-base">{t("Hubungkan ulang intervals.icu untuk memberi izin unggah.")}</p>{connect}</div>;
  const error = problem ?? fieldError("file");
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FileField label={t("File ride (maksimal 25 MB)")} accept=".fit,.gpx" file={file} onPick={(picked) => { setFile(picked); setProblem(null); }} error={error} help={t("Pilih file FIT atau GPX dari jam atau bike computer. PACEY meneruskannya ke intervals.icu dan tidak menyimpan filenya.")} />
      <FormActions submitLabel={t("Unggah")} pendingLabel={t("Mengunggah…")} failTitle={t("Belum terkirim")} pending={pending} message={message} />
    </form>
  );
}
