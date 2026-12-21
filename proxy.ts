import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/shared/config";
import { auth } from "@server/auth";

// Sudah login → /masuk diarahkan ke Hari ini (brief login § 5). Sesi divalidasi ke DB, bukan hanya cookie:
// cookie yang sesinya sudah dicabut harus tetap bisa membuka form login.
export async function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) return NextResponse.next();
  const session = await auth.api.getSession({ headers: request.headers, query: { disableRefresh: true } }).catch(() => null);
  return session ? NextResponse.redirect(new URL(ROUTES.today, request.url)) : NextResponse.next();
}

export const config = { matcher: ["/masuk"] };
