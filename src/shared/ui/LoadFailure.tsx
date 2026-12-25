"use client";

import { ApiError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { ButtonLink } from "./Button";
import { LoadError } from "./LoadError";
import { StatusBanner } from "./StatusBanner";
import { useT } from "../i18n";

type LoadFailureProps = { error: Error; onRetry: () => void; missingTitle: string; missingText?: string };

/** Layar satu data gagal dibuka: datanya tidak ada (404, atau alamatnya salah = 400), atau galat yang bisa dicoba lagi. */
export function LoadFailure({ error, onRetry, missingTitle, missingText }: LoadFailureProps) {
  const t = useT();
  if (error instanceof ApiError && [400, 404].includes(error.status)) {
    return <StatusBanner tone="info" title={missingTitle} action={<ButtonLink href={ROUTES.home}>{t("Ke Hari ini")}</ButtonLink>}>{missingText}</StatusBanner>;
  }
  return <LoadError message={error.message} onRetry={onRetry} />;
}
