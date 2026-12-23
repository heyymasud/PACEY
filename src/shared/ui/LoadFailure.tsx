import { ApiError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { ButtonLink } from "./Button";
import { LoadError } from "./LoadError";
import { StatusBanner } from "./StatusBanner";

type LoadFailureProps = { error: Error; onRetry: () => void; missingTitle: string; missingText?: string };

/** Layar satu data gagal dibuka: datanya tidak ada (404, atau alamatnya salah = 400), atau galat yang bisa dicoba lagi. */
export function LoadFailure({ error, onRetry, missingTitle, missingText }: LoadFailureProps) {
  if (error instanceof ApiError && [400, 404].includes(error.status)) {
    return <StatusBanner tone="info" title={missingTitle} action={<ButtonLink href={ROUTES.home}>Ke Hari ini</ButtonLink>}>{missingText}</StatusBanner>;
  }
  return <LoadError message={error.message} onRetry={onRetry} />;
}
