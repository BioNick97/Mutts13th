"use client";

import { useState } from "react";
import type { Menu, MenuCategory, MenuItem } from "@/types";
import { money } from "@/lib/format";

type Props = { initial: Menu };

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function MenuEditor({ initial }: Props) {
  const [menu, setMenu] = useState<Menu>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/menu", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(menu),
      });
      if (!res.ok) throw new Error(await res.text());
      setMsg("Saved!");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Couldn't save.");
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 2500);
    }
  }

  function patchItem(
    path:
      | { kind: "cat"; catIdx: number; itemIdx: number }
      | { kind: "special"; idx: number },
    patch: Partial<MenuItem>,
  ) {
    setMenu((m) => {
      const copy: Menu = structuredClone(m);
      if (path.kind === "cat") {
        const it = copy.categories[path.catIdx].items[path.itemIdx];
        copy.categories[path.catIdx].items[path.itemIdx] = { ...it, ...patch };
      } else {
        copy.specials[path.idx] = { ...copy.specials[path.idx], ...patch };
      }
      return copy;
    });
  }

  function removeItem(path:
    | { kind: "cat"; catIdx: number; itemIdx: number }
    | { kind: "special"; idx: number }) {
    setMenu((m) => {
      const copy: Menu = structuredClone(m);
      if (path.kind === "cat") {
        copy.categories[path.catIdx].items.splice(path.itemIdx, 1);
      } else {
        copy.specials.splice(path.idx, 1);
      }
      return copy;
    });
  }

  function addItem(catIdx: number) {
    setMenu((m) => {
      const copy: Menu = structuredClone(m);
      copy.categories[catIdx].items.push({
        id: makeId("item"),
        name: "New item",
        description: "",
        price: null,
        available: true,
      });
      return copy;
    });
  }

  function addSpecial() {
    setMenu((m) => ({
      ...m,
      specials: [
        ...m.specials,
        {
          id: makeId("sp"),
          name: "New special",
          description: "",
          price: null,
          available: true,
        },
      ],
    }));
  }

  function addCategory() {
    setMenu((m) => ({
      ...m,
      categories: [
        ...m.categories,
        {
          id: makeId("cat"),
          name: "New category",
          description: "",
          items: [],
        },
      ],
    }));
  }

  function removeCategory(idx: number) {
    setMenu((m) => {
      const copy: Menu = structuredClone(m);
      copy.categories.splice(idx, 1);
      return copy;
    });
  }

  function patchCategory(idx: number, patch: Partial<MenuCategory>) {
    setMenu((m) => {
      const copy: Menu = structuredClone(m);
      copy.categories[idx] = { ...copy.categories[idx], ...patch };
      return copy;
    });
  }

  return (
    <div className="mt-6 space-y-6 sm:space-y-8">
      <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-char-900/10 bg-cream-50 p-3 shadow-paper">
        <div className="min-w-0 text-sm text-char-800/80">
          Changes are in-memory until you click <strong>Save menu</strong>.
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {msg && <span className="text-sm">{msg}</span>}
          <button
            disabled={saving}
            onClick={save}
            className="rounded-md bg-ketchup-500 px-4 py-2 font-display uppercase text-cream-50 hover:bg-ketchup-600 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save menu"}
          </button>
        </div>
      </div>

      {/* Specials */}
      <section className="rounded-2xl border-2 border-char-900/10 bg-mustard-50 p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl uppercase">Specials</h3>
          <button
            onClick={addSpecial}
            className="rounded-md border border-char-900/15 bg-cream-50 px-3 py-1 text-sm"
          >
            + Add special
          </button>
        </div>
        <ul className="mt-3 space-y-3">
          {menu.specials.map((s, idx) => (
            <ItemRow
              key={s.id}
              item={s}
              onChange={(patch) =>
                patchItem({ kind: "special", idx }, patch)
              }
              onRemove={() => removeItem({ kind: "special", idx })}
            />
          ))}
          {menu.specials.length === 0 && (
            <li className="text-sm text-char-800/60">No specials running.</li>
          )}
        </ul>
      </section>

      {/* Categories */}
      {menu.categories.map((cat, catIdx) => (
        <section
          key={cat.id}
          className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-4"
        >
          <div className="grid gap-2 sm:grid-cols-[1fr,2fr,auto] sm:items-end">
            <label className="block">
              <span className="text-xs font-semibold">Category name</span>
              <input
                value={cat.name}
                onChange={(e) =>
                  patchCategory(catIdx, { name: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-2 py-1"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Description</span>
              <input
                value={cat.description ?? ""}
                onChange={(e) =>
                  patchCategory(catIdx, { description: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-2 py-1"
              />
            </label>
            <button
              onClick={() => {
                if (confirm(`Delete category "${cat.name}"?`)) {
                  removeCategory(catIdx);
                }
              }}
              className="rounded-md bg-char-900/5 px-3 py-1 text-sm text-ketchup-600"
            >
              Delete category
            </button>
          </div>

          <ul className="mt-4 space-y-3">
            {cat.items.map((it, itemIdx) => (
              <ItemRow
                key={it.id}
                item={it}
                onChange={(patch) =>
                  patchItem({ kind: "cat", catIdx, itemIdx }, patch)
                }
                onRemove={() =>
                  removeItem({ kind: "cat", catIdx, itemIdx })
                }
              />
            ))}
          </ul>

          <button
            onClick={() => addItem(catIdx)}
            className="mt-3 rounded-md border border-dashed border-char-900/30 bg-white px-3 py-2 text-sm"
          >
            + Add item to {cat.name}
          </button>
        </section>
      ))}

      <button
        onClick={addCategory}
        className="rounded-md border-2 border-dashed border-char-900/25 bg-white px-4 py-3 font-display uppercase text-sm"
      >
        + Add new category
      </button>
    </div>
  );
}

function ItemRow({
  item,
  onChange,
  onRemove,
}: {
  item: MenuItem;
  onChange: (patch: Partial<MenuItem>) => void;
  onRemove: () => void;
}) {
  return (
    <li className="rounded-lg border border-char-900/10 bg-white p-3">
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-[2fr,4fr,auto,auto,auto] md:items-end md:gap-2">
        <label className="block">
          <span className="text-xs font-semibold">Name</span>
          <input
            value={item.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-2 py-1"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold">Description</span>
          <input
            value={item.description}
            onChange={(e) => onChange({ description: e.target.value })}
            className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-2 py-1"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold">Price</span>
          <input
            type="number"
            step="0.25"
            min="0"
            value={item.price ?? ""}
            onChange={(e) =>
              onChange({
                // Empty input → null (price not set). Any value → number.
                price:
                  e.target.value === "" ? null : Number(e.target.value) || 0,
              })
            }
            placeholder="—"
            className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-2 py-1 text-right md:w-24"
          />
        </label>
        <label className="flex items-center gap-2 text-sm md:pt-5">
          <input
            type="checkbox"
            checked={item.available}
            onChange={(e) => onChange({ available: e.target.checked })}
          />
          Available
        </label>
        <div className="flex items-center justify-end md:items-end md:pt-5">
          <button
            onClick={onRemove}
            className="text-xs text-ketchup-600 underline underline-offset-4"
          >
            Remove
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-char-800/60">
        ID <code>{item.id}</code> · preview price: {money(item.price)}
      </p>
    </li>
  );
}
