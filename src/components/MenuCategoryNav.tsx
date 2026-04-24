"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";

type Category = { id: string; name: string };

type Props = {
  categories: Category[];
  /** If true, show a "Specials" pill/option that jumps to #specials */
  showSpecials?: boolean;
  className?: string;
};

/**
 * Customer-facing menu category navigation.
 *
 * Below `md` (≤767px — phones, landscape phones, very small tablets): a
 * dropdown/<select> that matches the admin pattern. Native picker on iOS
 * and Android, no overflow or label clipping regardless of how many
 * categories or how long their names are.
 *
 * `md+` (≥768px — tablets and up): a wrapping pill row with a clear
 * active highlight on whichever section is currently in view.
 *
 * Selecting/tapping either control smoothly scrolls the page to the
 * chosen section and updates the URL hash (using `replaceState` so the
 * browser back button isn't flooded).
 */
export default function MenuCategoryNav({
  categories,
  showSpecials = false,
  className,
}: Props) {
  // Single ordered list that feeds both the dropdown and the pill row.
  const items = useMemo(() => {
    const base: Category[] = categories.map((c) => ({ id: c.id, name: c.name }));
    if (showSpecials) base.unshift({ id: "specials", name: "⚡ Specials" });
    return base;
  }, [categories, showSpecials]);

  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  // Keep the selected category in sync with whichever section is
  // currently in view, so the UI never lies about where the user is.
  useEffect(() => {
    if (items.length === 0) return;

    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el != null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Of the currently-intersecting sections, pick the one nearest the top.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        // Section counts as "active" when its top is in the middle third
        // of the viewport — feels natural as the user scrolls.
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0,
      },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  function jumpTo(id: string) {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      // Update the hash without adding history entries for every click.
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${id}`);
      }
    }
  }

  const basePill =
    "inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-display uppercase tracking-wide transition";

  return (
    <nav
      aria-label="Menu categories"
      className={clsx("border-y border-char-900/10 py-3", className)}
    >
      {/* Phones / small tablets: labeled dropdown */}
      <div className="flex items-center gap-3 md:hidden">
        <label
          htmlFor="menu-category"
          className="shrink-0 font-hand text-base text-ketchup-500"
        >
          Jump to:
        </label>
        <div className="relative flex-1">
          <select
            id="menu-category"
            value={activeId}
            onChange={(e) => jumpTo(e.target.value)}
            className="h-11 w-full appearance-none truncate rounded-md border border-char-900/15 bg-cream-50 pl-3 pr-9 font-display text-sm uppercase tracking-wide text-char-900 focus:border-ketchup-500"
          >
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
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
      </div>

      {/* Tablets and up: wrapping pill row with active highlight */}
      <ul className="hidden flex-wrap items-center gap-2 md:flex">
        {showSpecials && (
          <li>
            <a
              href="#specials"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("specials");
              }}
              aria-current={activeId === "specials" ? "true" : undefined}
              className={clsx(
                basePill,
                activeId === "specials"
                  ? "border-ketchup-700 bg-ketchup-500 text-cream-50 shadow-diner"
                  : "border-ketchup-500/70 bg-ketchup-500/90 text-cream-50 hover:bg-ketchup-600",
              )}
            >
              <span aria-hidden className="mr-1">⚡</span>
              Specials
            </a>
          </li>
        )}
        {categories.map((c) => {
          const active = activeId === c.id;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(c.id);
                }}
                aria-current={active ? "true" : undefined}
                className={clsx(
                  basePill,
                  active
                    ? "border-ketchup-500 bg-mustard-200 text-char-900 shadow-diner"
                    : "border-char-900/15 bg-cream-50 text-char-800 hover:bg-mustard-100",
                )}
              >
                {c.name}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
