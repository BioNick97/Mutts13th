/**
 * Tiny admin auth.
 *
 * Single shared password + HMAC-signed session cookie. Enough to keep the
 * owner's phone log-in simple without shipping a full auth system.
 *
 * All crypto uses the Web Crypto API so the same module works in both the
 * Node runtime (route handlers, server components) and the Edge runtime
 * (middleware).
 *
 * For a real rollout, swap this for Auth.js or a managed provider.
 */
import { cookies } from "next/headers";

const COOKIE_NAME = "mutts_admin";
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours
const encoder = new TextEncoder();

function getSecret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[auth] ADMIN_SESSION_SECRET is unset or too short in production.",
      );
    }
    return "dev-secret-do-not-use-in-production";
  }
  return s;
}

async function hmacSign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return toHex(new Uint8Array(sig));
}

function toHex(buf: Uint8Array): string {
  let out = "";
  for (const b of buf) out += b.toString(16).padStart(2, "0");
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function verifyPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "change-me";
  return constantTimeEqual(input, expected);
}

export async function createSessionCookieValue(): Promise<string> {
  const issued = Date.now().toString();
  const sig = await hmacSign(issued);
  return `${issued}.${sig}`;
}

export async function isValidSessionCookie(
  raw: string | undefined,
): Promise<boolean> {
  if (!raw) return false;
  const dot = raw.indexOf(".");
  if (dot <= 0) return false;
  const issued = raw.slice(0, dot);
  const mac = raw.slice(dot + 1);
  const expected = await hmacSign(issued);
  if (!constantTimeEqual(mac, expected)) return false;
  const ageMs = Date.now() - Number(issued);
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < MAX_AGE_SECONDS * 1000;
}

/** Convenience wrapper for server components — reads the cookie from the request. */
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const c = cookieStore.get(COOKIE_NAME)?.value;
  return isValidSessionCookie(c);
}

export const ADMIN_COOKIE = {
  name: COOKIE_NAME,
  maxAge: MAX_AGE_SECONDS,
};
