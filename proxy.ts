import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/shared/config";

// Sudah login → /masuk diarahkan ke Hari ini (brief login § 5). Cek cookie saja; validasi sesi tetap di server.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.redirect(new URL(ROUTES.today, request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/masuk"] };
