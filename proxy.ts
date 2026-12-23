import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/shared/config";
import { auth } from "@server/auth";
import { isOnboardingDone } from "@server/profile/onboarding";

// Gerbang halaman: belum login → /masuk; onboarding belum selesai → /onboarding (brief onboarding § 6); /masuk saat sudah
// login → beranda (ROUTES.home). Sesi divalidasi ke DB, bukan hanya cookie: cookie yang sesinya dicabut harus tetap bisa membuka form login.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (pathname === "/") return redirect(ROUTES.home); // alamat utama tidak punya halaman; gerbang di bawah berlaku untuk tujuannya
  const session = getSessionCookie(request)
    ? await auth.api.getSession({ headers: request.headers, query: { disableRefresh: true } }).catch(() => null)
    : null;

  if (pathname === ROUTES.login) return session ? redirect(ROUTES.home) : NextResponse.next();
  if (!session) return redirect(`${ROUTES.login}?next=${encodeURIComponent(pathname + search)}`);
  const done = await isOnboardingDone(session.user.id);
  // `search` ikut dibawa: callback OAuth mengirim ?koneksi= ke beranda.
  if (!done && pathname !== ROUTES.onboarding) return redirect(ROUTES.onboarding + search);
  if (done && pathname === ROUTES.onboarding) return redirect(ROUTES.home);
  return NextResponse.next();
}

export const config = { matcher: ["/", "/masuk", "/onboarding", "/hari-ini", "/sesi/:path*", "/insight/:path*", "/laporan/:path*", "/stok-fueling", "/coach/:path*", "/notifikasi", "/pengaturan", "/ringkasan"] };
