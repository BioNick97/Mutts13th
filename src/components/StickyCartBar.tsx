"use client";

/**
 * Mobile sticky cart bar.
 *
 * Pops up at the bottom of the screen on mobile/tablet whenever the
 * cart has at least one item. Hidden on desktop (the header cart is
 * fine there) and hidden on the /order page itself (the page IS the
 * cart, no need to nudge).
 *
 * UX cribbed from Chipotle / Sweetgreen / Doordash — the running total
 * + item count + big "View Cart" tap target is the standard pattern
 * that converts browse → checkout on mobile.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cartItemCount, cartTotals, useCart } from "@/lib/cart";
import { money } from "@/lib/format";

export default function StickyCartBar() {
  const lines = useCart((s) => s.lines);
  const pathname = usePathname();

  // Defer reading the cart until after mount to avoid a hydration
  // mismatch — the cart lives in localStorage.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const count = cartItemCount(lines);
  if (count === 0) return null;

  // Don't show on the /order page itself — the cart is already the
  // entire page there.
  if (pathname?.startsWith("/order")) return null;

  // Don't show inside the admin dashboard.
  if (pathname?.startsWith("/admin")) return null;

  const { subtotal } = cartTotals(lines);

  return (
    <>
      {/* Spacer so the fixed bar doesn't cover the bottom of the page on mobile.
          Hidden on md+ since the bar itself is hidden on desktop. */}
      <div className="h-20 md:hidden" aria-hidden />

      <div
        className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-char-900/10 bg-cream-50/95 px-3 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-cream-50/85 md:hidden"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.625rem)",
        }}
      >
        <Link
          href="/order"
          className="flex w-full items-center justify-between gap-3 rounded-lg bg-ketchup-500 px-4 py-3 font-display uppercase text-cream-50 shadow-md transition hover:bg-ketchup-600 active:scale-[0.99]"
          aria-label={`View cart — ${count} item${count === 1 ? "" : "s"}, subtotal ${money(subtotal)}`}
        >
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-mustard-300 px-1.5 text-sm font-bold text-char-900"
            >
              {count}
            </span>
            <span className="text-base tracking-wide">View Cart</span>
          </span>
          <span className="flex items-center gap-2 text-base">
            <span className="font-bold">{money(subtotal)}</span>
            <span aria-hidden className="text-lg">→</span>
          </span>
        </Link>
      </div>
    </>
  );
}
