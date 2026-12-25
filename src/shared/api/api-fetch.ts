export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly fields: FieldErrors = {}) {
    super(message);
  }
}

export const OFFLINE = "Tidak bisa terhubung. Periksa koneksi lalu coba lagi.";

/** Panggil /api. Galat selalu berupa ApiError dengan pesan siap tampil; sesi habis → login lalu kembali ke layar ini. */
export async function apiFetch<T>(path: string, options: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const { method = "GET", body, signal } = options;
  let response: Response;
  try {
    // FormData = unggah file; browser menulis content-type-nya sendiri.
    response = await fetch(path, { method, signal, ...(body instanceof FormData ? { body } : body !== undefined && { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }) });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, OFFLINE);
  }
  const payload = await response.json().catch(() => null);
  if (response.status === 401 || payload?.error?.code === "CONSENT_REQUIRED") window.location.reload(); // proxy.ts mengarahkan ke /masuk?next=… atau /persetujuan
  if (!response.ok) throw new ApiError(response.status, payload?.error?.message ?? OFFLINE, payload?.error?.fields);
  return payload as T;
}
