import { NextResponse, type NextRequest } from "next/server";
import { isValidSessionCookie, ADMIN_COOKIE } from "@/lib/auth";

// Protect everything under /admin except /admin/login.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname.startsWith("/admin/login");
  if (isLogin) return NextResponse.next();

  const cookie = req.cookies.get(ADMIN_COOKIE.name)?.value;
  if (await isValidSessionCookie(cookie)) return NextResponse.next();

  const loginUrl = new URL("/admin/login", req.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*"],
};
