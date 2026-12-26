"use client";

import { useState } from "react";
import { ApiError } from "@/shared/api";
import { useT } from "@/shared/i18n";
import { FileField } from "@/shared/ui";
import { readRouteFile } from "../api/event-api";
import type { RouteFile } from "../model/types";

const MAX_BYTES = 25 * 1024 * 1024;

/** File GPX dibaca begitu dipilih; isiannya terisi, dan filenya tidak disimpan (FR-EVT-08). */
export function RouteFileField({ onRead, onPending }: { onRead: (route: RouteFile) => void; onPending: (isPending: boolean) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  async function read(file: File | null) {
    setPicked(file);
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
    <div className="mb-3">
      <FileField label={t("File rute GPX (boleh kosong)")} accept=".gpx" file={picked} onPick={(file) => void read(file)} error={problem ?? undefined} help={t("Mengisi jarak, elevasi, dan tanjakan. File dan jalur GPS-nya tidak disimpan.")} />
      <p role="status" className="mt-1 text-sm font-semibold empty:hidden">{status}</p>
    </div>
  );
}
