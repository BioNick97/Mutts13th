import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createSessionCookieValue,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "");
  const redirectTo = String(form.get("redirect") ?? "/admin");

  if (!verifyPassword(password)) {
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("error", "1");
    if (redirectTo) url.searchParams.set("next", redirectTo);
    return NextResponse.redirect(url, 303);
  }

  const res = NextResponse.redirect(new URL(redirectTo, req.url), 303);
  const sessionValue = await createSessionCookieValue();
  res.cookies.set(ADMIN_COOKIE.name, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_COOKIE.maxAge,
  });
  return res;
}

export async function DELETE(req: Request) {
  const res = NextResponse.redirect(new URL("/admin/login", req.url), 303);
  res.cookies.delete(ADMIN_COOKIE.name);
  return res;
}
