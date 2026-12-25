// Pembungkus route handler (arsitektur § 8): sesi, cek Origin non-GET (CSRF § 10.1), format error seragam.
import { POLICY_VERSION } from "@/shared/config";
import { type Access, loadAccess } from "@server/account";
import { auth } from "@server/auth";
import { requireEnv } from "@server/db";
import { AthleteConflictError, IntervalsAuthError, IntervalsDeferredError, IntervalsDeniedError, IntervalsUnavailableError, NotConnectedError } from "@server/intervals/errors";
import { UnknownFuelItemError } from "@server/fueling";
import { RideNotFoundError } from "@server/insight";
import { logger } from "@server/logger";
import { UnknownWilayahError } from "@server/profile";
import { OnboardingOrderError } from "@server/profile/onboarding";
import { SubscriptionTakenError } from "@server/push";
import { RuleViolationError, SessionNotFoundError, SessionStateError } from "@server/session/errors";
import { z } from "zod";

export function apiError(status: number, code: string, message: string, extra: object = {}): Response {
  return Response.json({ error: { code, message, ...extra } }, { status });
}

function toErrorResponse(error: unknown): Response {
  if (error instanceof z.ZodError) return apiError(400, "VALIDATION", "Data tidak valid.", { fields: z.flattenError(error).fieldErrors });
  if (error instanceof SyntaxError) return apiError(400, "VALIDATION", "Body harus JSON.");
  if (error instanceof UnknownWilayahError) return apiError(400, "VALIDATION", "Data tidak valid.", { fields: { wilayahCode: ["Pilih kelurahanmu."] } });
  if (error instanceof UnknownFuelItemError) return apiError(400, "VALIDATION", "Item itu tidak ada. Muat ulang halaman.");
  if (error instanceof SessionNotFoundError) return apiError(404, "NOT_FOUND", "Tidak ditemukan. Programmu mungkin sudah berubah.");
  if (error instanceof RideNotFoundError) return apiError(404, "NOT_FOUND", "Ride tidak ditemukan.");
  if (error instanceof SubscriptionTakenError) return apiError(409, "SUBSCRIPTION_TAKEN", "Browser ini terdaftar untuk akun lain. Nyalakan notifikasi lagi.");
  if (error instanceof SessionStateError) return apiError(409, "SESSION_STATE", error.message);
  if (error instanceof RuleViolationError) return apiError(422, "RULE_VIOLATION", error.message, { rules: error.rules });
  if (error instanceof OnboardingOrderError) return apiError(409, "ONBOARDING_ORDER", "Selesaikan layar sebelumnya dulu.");
  if (error instanceof IntervalsAuthError) return apiError(422, "INTERVALS_REJECTED", "intervals.icu menolak kredensial ini. Periksa lagi isinya.");
  if (error instanceof IntervalsDeniedError) return apiError(422, "INTERVALS_DENIED", error.message);
  if (error instanceof AthleteConflictError) return apiError(409, "ATHLETE_CONFLICT", "Akun intervals.icu ini tidak bisa dipakai: PACEY sudah terhubung ke akun lain.");
  if (error instanceof NotConnectedError) return apiError(409, "NOT_CONNECTED", "Hubungkan intervals.icu dulu.");
  if (error instanceof IntervalsDeferredError) {
    return apiError(429, "INTERVALS_LIMIT", "Batas permintaan intervals.icu tercapai. Coba lagi nanti.", { retryAfterS: Math.max(1, Math.ceil((error.retryAt.getTime() - Date.now()) / 1000)) });
  }
  logger.error({ err: error }, "route handler gagal");
  if (error instanceof IntervalsUnavailableError) {
    return apiError(503, "INTERVALS_UNAVAILABLE", "intervals.icu sedang tidak bisa dihubungi. Coba lagi nanti.");
  }
  return apiError(500, "INTERNAL", "Terjadi kesalahan. Coba lagi.");
}

/** Handler tanpa sesi: cek Origin dan format galat saja. */
export function withErrors(handler: (request: Request) => Promise<Response>) {
  return async (request: Request): Promise<Response> => {
    try {
      if (request.method !== "GET" && request.headers.get("origin") !== new URL(requireEnv("BETTER_AUTH_URL")).origin) {
        return apiError(403, "BAD_ORIGIN", "Permintaan ditolak.");
      }
      return await handler(request);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

type SessionOptions = { /** false = boleh sebelum kebijakan privasi disetujui. */ needsConsent?: boolean; needsAdmin?: boolean };

/** Handler untuk pengguna yang sudah login, akunnya aktif, dan sudah menyetujui kebijakan privasi (FR-ONB-14, BR-ADM-05). */
export function withSession(handler: (userId: string, request: Request, access: Access) => Promise<Response>, { needsConsent = true, needsAdmin = false }: SessionOptions = {}) {
  return withErrors(async (request) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const access = session && (await loadAccess(session.user.id, POLICY_VERSION));
    if (!session || !access?.isActive) return apiError(401, "UNAUTHENTICATED", "Masuk dulu.");
    if (needsConsent && !access.hasConsent) return apiError(403, "CONSENT_REQUIRED", "Setujui kebijakan privasi dulu.");
    if (needsAdmin && !access.isAdmin) return apiError(403, "FORBIDDEN", "Hanya untuk admin.");
    return handler(session.user.id, request, access);
  });
}
