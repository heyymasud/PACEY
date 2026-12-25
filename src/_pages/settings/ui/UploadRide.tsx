"use client";

import { type ReactNode, useId, useState } from "react";
import type { Connection } from "@/entities/athlete";
import { useSubmit } from "@/shared/lib";
import { Button, LABEL_CLASS, StatusBanner } from "@/shared/ui";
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

type UploadRideProps = { connection: Connection; /** Tombol atau tautan untuk menghubungkan (ulang) intervals.icu. */ connect: ReactNode };

/** Unggah satu file ride (FR-DAT-07, UF-15): diteruskan ke intervals.icu, filenya tidak disimpan. */
export function UploadRide({ connection, connect }: UploadRideProps) {
  const t = useT();
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [result, setResult] = useState("");
  const { formRef, pending, submit, fieldError, message } = useSubmit(async () => {
    setResult("");
    const found = checkFile(t, file);
    setProblem(found);
    if (!file || found) return;
    const { duplicate } = await uploadRide(file);
    setResult(duplicate ? t("File ini sudah pernah diunggah. Tidak ada yang dikirim ulang.") : t("File terkirim. Ride-mu muncul di Hari ini setelah selesai dibaca."));
  });
  if (connection.status !== "terhubung") return <div className="flex flex-col items-start gap-4"><p className="max-w-prose text-base">{t("Hubungkan intervals.icu dulu supaya file-mu bisa diteruskan ke sana.")}</p>{connect}</div>;
  if (!connection.canUpload) return <div className="flex flex-col items-start gap-4"><p className="max-w-prose text-base">{t("Hubungkan ulang intervals.icu untuk memberi izin unggah.")}</p>{connect}</div>;
  const error = problem ?? fieldError("file");
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col items-start gap-4">
      <p id={`${id}-bantuan`} className="max-w-prose text-base">{t("Pilih file FIT atau GPX dari jam atau bike computer. PACEY meneruskannya ke intervals.icu dan tidak menyimpan filenya.")}</p>
      <div className="field-box w-full px-4 py-2.5">
        <label htmlFor={id} className={`block ${LABEL_CLASS}`}>{t("File ride (maksimal 25 MB)")}</label>
        <input
          id={id} type="file" accept=".fit,.gpx" aria-invalid={error ? true : undefined} aria-describedby={[error && `${id}-galat`, `${id}-bantuan`].filter(Boolean).join(" ")}
          onChange={(event) => { setFile(event.target.files?.[0] ?? null); setProblem(null); setResult(""); }}
          className="mt-1 min-h-11 w-full cursor-pointer text-base text-ink file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-transparent file:px-0 file:font-semibold file:underline file:underline-offset-4"
        />
        {error && <p id={`${id}-galat`} role="alert" className="pb-1 text-sm text-danger">{error}</p>}
      </div>
      {message && <StatusBanner tone="galat" title={t("Belum terkirim")}>{message}</StatusBanner>}
      <Button type="submit" pendingLabel={pending && t("Mengunggah…")}>{t("Unggah")}</Button>
      <p role="status" className="max-w-prose text-base font-semibold empty:hidden">{result}</p>
    </form>
  );
}
