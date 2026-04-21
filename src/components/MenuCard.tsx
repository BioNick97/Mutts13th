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
        "group relative flex flex-col rounded-xl border-2 border-char-900/10 bg-cream-50 p-5 shadow-paper transition hover:shadow-lg",
        sold && "opacity-70",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl uppercase leading-tight text-char-900">
          {item.name}
        </h3>
        {item.price != null && (
          <span className="shrink-0 font-display text-lg text-ketchup-600">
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

      <div className="mt-auto flex items-center justify-between pt-4">
        {sold ? (
          <span className="font-hand text-lg text-ketchup-600">
            Sold out — back soon!
          </span>
        ) : (
          <span className="font-hand text-lg text-char-800/70">
            {added ? "Added!" : "Fresh off the grill"}
          </span>
        )}

        {showAdd && (
          <button
            onClick={handleAdd}
            disabled={sold}
            className={clsx(
              "rounded-md px-3 py-2 font-display text-sm uppercase tracking-wide transition",
              sold
                ? "cursor-not-allowed bg-char-900/10 text-char-800/50"
                : "bg-ketchup-500 text-cream-50 shadow-diner hover:bg-ketchup-600",
            )}
          >
            {added ? "✓ Added" : "Add"}
          </button>
        )}
      </div>
    </div>
  );
}
