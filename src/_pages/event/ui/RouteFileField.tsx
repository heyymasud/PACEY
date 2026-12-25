"use client";

import { useId, useState } from "react";
import { ApiError } from "@/shared/api";
import { useT } from "@/shared/i18n";
import { LABEL_CLASS } from "@/shared/ui";
import { readRouteFile } from "../api/event-api";
import type { RouteFile } from "../model/types";

const MAX_BYTES = 25 * 1024 * 1024;

/** File GPX dibaca begitu dipilih; isiannya terisi, dan filenya tidak disimpan (FR-EVT-08). */
export function RouteFileField({ onRead, onPending }: { onRead: (route: RouteFile) => void; onPending: (isPending: boolean) => void }) {
  const t = useT();
  const id = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  async function read(file: File | undefined) {
    setProblem(null);
    setStatus("");
    if (!file) return;
    if (file.size > MAX_BYTES) return setProblem(t("File ini lebih dari 25 MB. Pilih file rute saja."));
    setStatus(t("Membaca rute…"));
    onPending(true);
    try {
      const route = await readRouteFile(file);
      onRead(route);
      setStatus(route.elevationM === null ? t("Rute terbaca. File ini tidak memuat elevasi.") : t("Rute terbaca. Periksa isian di bawah."));
    } catch (error) {
      setStatus("");
      setProblem(error instanceof ApiError ? error.fields.file?.[0] ?? t(error.message) : t("Terjadi kesalahan. Coba lagi."));
    }
    onPending(false);
  }

  return (
    <div className="field-box px-4 py-2.5">
      <label htmlFor={id} className={`block ${LABEL_CLASS}`}>{t("File rute GPX (boleh kosong)")}</label>
      <input
        id={id} type="file" accept=".gpx" aria-invalid={problem ? true : undefined} aria-describedby={[problem && `${id}-galat`, `${id}-bantuan`].filter(Boolean).join(" ")}
        onChange={(event) => { void read(event.target.files?.[0]); }}
        className="mt-1 min-h-11 w-full cursor-pointer text-base text-ink file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-transparent file:px-0 file:font-semibold file:underline file:underline-offset-4"
      />
      {problem && <p id={`${id}-galat`} role="alert" className="pb-1 text-sm text-danger">{problem}</p>}
      <p role="status" className="pb-1 text-sm font-semibold empty:hidden">{status}</p>
      <p id={`${id}-bantuan`} className="pb-1 text-sm text-muted">{t("Mengisi jarak, elevasi, dan tanjakan. File dan jalur GPS-nya tidak disimpan.")}</p>
    </div>
  );
}
