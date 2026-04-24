"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import clsx from "clsx";

type NavItem = { href: string; label: string };

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/hours", label: "Hours" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/contact", label: "Contact" },
  { href: "/admin/orders", label: "Orders" },
];

function isActive(pathname: string, href: string): boolean {
  // `/admin` should only match exactly (not every sub-page), but child pages
  // should match their own prefix.
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Admin section navigation.
 *
 * Phone / small tablet: a native <select> dropdown. Cleaner than trying to
 * cram 7+ tabs into one visible row; also gives iOS/Android a proper system
 * picker that's fully touch-friendly.
 *
 * md+ : a wrapping pill row with clear active highlight.
 */
export default function AdminNav() {
  const pathname = usePathname() ?? "/admin";
  const router = useRouter();

  const activeHref =
    NAV.find((n) => isActive(pathname, n.href))?.href ?? "/admin";

  return (
    <nav aria-label="Admin sections" className="mb-6 sm:mb-8">
      {/* Mobile / small tablet: select dropdown */}
      <div className="flex items-center gap-2 md:hidden">
        <label htmlFor="admin-section" className="sr-only">
          Choose admin section
        </label>
        <div className="relative flex-1">
          <select
            id="admin-section"
            value={activeHref}
            onChange={(e) => router.push(e.target.value)}
            className="h-11 w-full appearance-none rounded-md border border-char-900/15 bg-cream-50 pl-3 pr-9 font-display text-sm uppercase tracking-wide text-char-900"
          >
            {NAV.map((n) => (
              <option key={n.href} value={n.href}>
                {n.label}
              </option>
            ))}
          </select>
          {/* Custom chevron (appearance-none hides the native one) */}
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-char-800"
            fill="currentColor"
          >
            <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 011.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" />
          </svg>
        </div>
        <Link
          href="/"
          className="inline-flex h-11 shrink-0 items-center rounded-md border border-char-900/15 bg-cream-50 px-3 font-display text-sm uppercase tracking-wide hover:bg-mustard-100"
        >
          ↗ Site
        </Link>
      </div>

      {/* Tablet wide / desktop: wrapping pill row */}
      <ul className="hidden flex-wrap items-center gap-2 md:flex">
        {NAV.map((n) => {
          const active = isActive(pathname, n.href);
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "inline-flex min-h-[40px] items-center rounded-full border px-4 font-display text-sm uppercase tracking-wide transition",
                  active
                    ? "border-ketchup-500 bg-ketchup-500 text-cream-50 shadow-diner"
                    : "border-char-900/15 bg-cream-50 text-char-800 hover:bg-mustard-100",
                )}
              >
                {n.label}
              </Link>
            </li>
          );
        })}
        <li className="ml-auto">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center rounded-full border border-char-900/15 bg-cream-50 px-4 font-display text-sm uppercase tracking-wide hover:bg-mustard-100"
          >
            ↗ View site
          </Link>
        </li>
      </ul>
    </nav>
  );
}
