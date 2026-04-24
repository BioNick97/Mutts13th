"use client";

import clsx from "clsx";
import { useState } from "react";
import type { MenuItem } from "@/types";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";

type Props = {
  item: MenuItem;
  showAdd?: boolean;
};

export default function MenuCard({ item, showAdd = true }: Props) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  const sold = !item.available;

  function handleAdd() {
    if (sold) return;
    add(item, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1000);
  }

  return (
    <div
      className={clsx(
        "group relative flex h-full flex-col rounded-xl border-2 border-char-900/10 bg-cream-50 p-4 shadow-paper transition hover:shadow-lg sm:p-5",
        sold && "opacity-70",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg uppercase leading-tight text-char-900 sm:text-xl">
          {item.name}
        </h3>
        {item.price != null && (
          <span className="shrink-0 font-display text-base text-ketchup-600 sm:text-lg">
            {money(item.price)}
          </span>
        )}
      </div>

      {item.description && (
        <p className="mt-2 text-sm leading-relaxed text-char-800/90">
          {item.description}
        </p>
      )}

      {item.tags && item.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-mustard-100 px-2 py-0.5 text-xs uppercase tracking-wide text-char-800"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        {sold ? (
          <span className="font-hand text-base text-ketchup-600 sm:text-lg">
            Sold out — back soon!
          </span>
        ) : (
          <span className="font-hand text-base text-char-800/70 sm:text-lg">
            {added ? "Added!" : "Fresh off the grill"}
          </span>
        )}

        {showAdd && (
          <button
            onClick={handleAdd}
            disabled={sold}
            className={clsx(
              "ml-auto inline-flex min-h-[40px] items-center justify-center rounded-md px-4 py-2 font-display text-sm uppercase tracking-wide transition",
              sold
                ? "cursor-not-allowed bg-char-900/10 text-char-800/50"
                : "bg-ketchup-500 text-cream-50 shadow-diner hover:bg-ketchup-600 active:translate-y-[1px]",
            )}
            aria-label={`Add ${item.name} to cart`}
          >
            {added ? "✓ Added" : "Add"}
          </button>
        )}
      </div>
    </div>
  );
}
