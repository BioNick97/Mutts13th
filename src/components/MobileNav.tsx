"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import type { SiteConfig } from "@/types";

type Props = {
  links: { href: string; label: string }[];
  site: SiteConfig;
};

export default function MobileNav({ links, site }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-char-900/15 text-char-800"
        aria-label="Open menu"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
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
            "absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-cream-50 shadow-2xl transition-transform",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-char-900/10 px-5 py-4">
            <span className="font-display text-xl uppercase">Menu</span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="h-9 w-9 rounded-md hover:bg-char-900/5"
            >
              ✕
            </button>
          </div>
          <ul className="flex flex-col gap-1 p-5">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 font-display uppercase text-lg tracking-wide hover:bg-mustard-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 border-t border-char-900/10 pt-4">
              <a
                href={site.contact.phoneHref}
                className="block rounded-md bg-mustard-300 px-3 py-3 font-display uppercase text-lg tracking-wide text-char-900"
              >
                📞 Call {site.contact.phone}
              </a>
            </li>
            <li>
              <a
                href={site.location.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block rounded-md border border-char-900/15 px-3 py-3 font-display uppercase text-lg tracking-wide"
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
