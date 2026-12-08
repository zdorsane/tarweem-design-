import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const LOCALES = ["fr", "ar"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, first, second] = pathname.split("/");

  // /marketplace, /dashboard, /login… without a locale → default French
  if (first && !LOCALES.includes(first) && ["dashboard", "login", "signup", "marketplace", "inspiration", "designers"].includes(first)) {
    const url = request.nextUrl.clone();
    url.pathname = `/fr${pathname}`;
    return NextResponse.redirect(url);
  }

  const { response, userId } = await updateSession(request);

  // Protected area: dashboard requires a session.
  if (LOCALES.includes(first) && second === "dashboard" && !userId) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/login`;
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  // Signed-in users skip the auth pages.
  if (LOCALES.includes(first) && (second === "login" || second === "signup") && userId) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/dashboard`;
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // Marketplace routes only — the marketing site and static assets stay untouched.
  matcher: ["/(fr|ar)/:path*", "/(dashboard|login|signup|marketplace|inspiration|designers)/:path*", "/(dashboard|login|signup|marketplace|inspiration)"],
};
