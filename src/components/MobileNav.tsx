"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import type { SiteConfig } from "@/types";

type Props = {
  links: { href: string; label: string }[];
  site: SiteConfig;
};

export default function MobileNav({ links, site }: Props) {
  const [open, setOpen] = useState(false);

  // Lock body scroll when the drawer is open so the page behind doesn't
  // scroll underneath the user's thumb.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Close on Escape for keyboard users.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-char-900/15 text-char-800 hover:bg-char-900/5"
        aria-label="Open menu"
        aria-expanded={open}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </svg>
      </button>

      <div
        className={clsx(
          "fixed inset-0 z-50 transition",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={clsx(
            "absolute inset-0 bg-char-900/50 transition-opacity",
            open ? "opacity-100" : "opacity-0",
          )}
        />
        <nav
          className={clsx(
            "absolute right-0 top-0 flex h-[100dvh] w-[88vw] max-w-sm flex-col bg-cream-50 shadow-2xl transition-transform duration-200 ease-out",
            open ? "translate-x-0" : "translate-x-full",
          )}
          aria-label="Mobile"
        >
          <div className="flex items-center justify-between border-b border-char-900/10 px-4 py-3 sm:px-5 sm:py-4">
            <span className="font-display text-xl uppercase">Menu</span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-md text-lg hover:bg-char-900/5"
            >
              ✕
            </button>
          </div>
          <ul className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 sm:p-5">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 font-display text-lg uppercase tracking-wide hover:bg-mustard-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 border-t border-char-900/10 pt-4">
              <a
                href={site.contact.phoneHref}
                className="flex items-center justify-center gap-2 rounded-md bg-mustard-300 px-3 py-3 font-display text-base uppercase tracking-wide text-char-900 sm:text-lg"
              >
                📞 Call {site.contact.phone}
              </a>
            </li>
            <li>
              <a
                href={site.location.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center justify-center gap-2 rounded-md border border-char-900/15 px-3 py-3 font-display text-base uppercase tracking-wide sm:text-lg"
              >
                📍 Directions
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
