"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartItemCount, useCart } from "@/lib/cart";

export default function CartButton() {
  const lines = useCart((s) => s.lines);
  // Avoid hydration mismatch by only reading cart state after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? cartItemCount(lines) : 0;

  return (
    <Link
      href="/order"
      className="relative inline-flex h-11 items-center gap-1.5 rounded-md bg-char-900 px-2.5 font-display text-sm uppercase tracking-wide text-cream-50 hover:bg-char-800 xs:px-3 sm:gap-2"
      aria-label={`View cart${count > 0 ? ` (${count} items)` : ""}`}
    >
      <span aria-hidden className="text-base">🛍️</span>
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-mustard-300 px-1.5 text-xs font-bold text-char-900">
          {count}
        </span>
      )}
    </Link>
  );
}
