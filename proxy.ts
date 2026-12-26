import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { POLICY_VERSION, ROUTES } from "@/shared/config";
import { type Language, LANGUAGE_COOKIE, LANGUAGE_MAX_AGE_S, readLanguage } from "@/shared/i18n";
import { loadAccess } from "@server/account";
import { auth } from "@server/auth";

// Gerbang halaman: belum login atau akun tidak aktif → /masuk; belum setuju kebijakan privasi → /persetujuan; onboarding belum selesai → /onboarding (brief onboarding § 6); /masuk saat sudah
// login → beranda (ROUTES.home). Sesi divalidasi ke DB, bukan hanya cookie: cookie yang sesinya dicabut harus tetap bisa membuka form login.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (pathname === "/") return redirect(ROUTES.home); // alamat utama tidak punya halaman; gerbang di bawah berlaku untuk tujuannya
  const session = getSessionCookie(request)
    ? await auth.api.getSession({ headers: request.headers, query: { disableRefresh: true } }).catch(() => null)
    : null;

  const access = session && (await loadAccess(session.user.id, POLICY_VERSION));
  if (pathname === ROUTES.login) return access?.isActive ? redirect(ROUTES.home) : NextResponse.next();
  if (!access?.isActive) return redirect(`${ROUTES.login}?next=${encodeURIComponent(pathname + search)}`);
  if (!access.hasConsent) return pathname === ROUTES.consent ? NextResponse.next() : redirect(ROUTES.consent);
  if (pathname === ROUTES.consent || (pathname === ROUTES.admin && !access.isAdmin)) return redirect(ROUTES.home);
  const done = access.onboardingDone;
  // `search` ikut dibawa: callback OAuth mengirim ?koneksi= ke beranda.
  if (!done && pathname !== ROUTES.onboarding) return redirect(ROUTES.onboarding + search);
  if (done && pathname === ROUTES.onboarding) return redirect(ROUTES.home);
  return done ? withLanguage(request, access.language) : NextResponse.next();
}

/** Setelah onboarding pilihan di akun yang berlaku: perangkat baru ikut, termasuk halaman yang sedang diminta ini (FR-ONB-02). */
function withLanguage(request: NextRequest, language: Language): NextResponse {
  if (readLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value) === language) return NextResponse.next();
  request.cookies.set(LANGUAGE_COOKIE, language);
  const response = NextResponse.next({ request: { headers: new Headers(request.headers) } });
  response.cookies.set(LANGUAGE_COOKIE, language, { path: "/", maxAge: LANGUAGE_MAX_AGE_S, sameSite: "lax" });
  return response;
}

export const config = { matcher: ["/", "/masuk", "/persetujuan", "/onboarding", "/admin", "/hari-ini", "/program", "/sesi/:path*", "/insight/:path*", "/laporan/:path*", "/stok-fueling", "/coach/:path*", "/notifikasi", "/pengaturan", "/ringkasan", "/progres", "/rapor/:path*", "/event/:path*"] };
