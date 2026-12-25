import { OAUTH_START_PATH } from "../api/connection-api";

/** Ke halaman izin intervals.icu. Tautan biasa: tujuannya di luar aplikasi. */
export function ConnectLink({ children }: { children: string }) {
  return <a href={OAUTH_START_PATH} className="accent-fill flex min-h-14 w-full items-center justify-center rounded-full px-6 py-2 text-center text-lg font-bold hover:underline">{children}</a>;
}
