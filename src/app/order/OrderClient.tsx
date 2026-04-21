"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import clsx from "clsx";
import type { Menu, SiteConfig } from "@/types";
import { cartTotals, useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { getOpenStatus, prettyTime } from "@/lib/hours";
import MenuCard from "@/components/MenuCard";
import { LinkButton, Button } from "@/components/Button";

type Props = { site: SiteConfig; menu: Menu };

export default function OrderClient({ site, menu }: Props) {
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const setNotes = useCart((s) => s.setNotes);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const totals = useMemo(() => cartTotals(lines), [lines]);
  const open = getOpenStatus(site);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    pickupTime: "ASAP",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    lines.length > 0 && form.name.trim().length > 1 && form.phone.trim().length >= 7;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim() || undefined,
          },
          pickupTime: form.pickupTime,
          notes: form.notes.trim() || undefined,
          lines,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Something went sideways. Try again?");
      }
      const { id } = await res.json();
      clear();
      router.push(`/order/confirmation?id=${encodeURIComponent(id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't place order.");
    } finally {
      setSubmitting(false);
    }
  }

  // Flatten items for quick-add column
  const quickAdds = menu.categories
    .flatMap((c) => c.items)
    .filter((i) => i.available);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-lg text-ketchup-500">Pickup order</p>
          <h1 className="mt-1 font-display text-4xl uppercase sm:text-5xl">
            Build your order
          </h1>
          <p className="mt-2 max-w-xl text-char-800/90">
            Add items, tell us your name, pick a time. We'll get it hot at the
            window. Pay when you grab it.
          </p>
        </div>
        {!open.isOpen && (
          <div className="rounded-lg bg-char-900/5 px-4 py-3 text-sm">
            <strong>Shop's closed right now.</strong> You can still place an
            order — we'll start on it when we open
            {open.today?.open ? ` (${prettyTime(open.today.open)})` : ""}.
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr,1fr]">
        {/* LEFT: cart + checkout */}
        <div>
          <section className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 shadow-paper sm:p-6">
            <h2 className="font-display text-2xl uppercase">Your order</h2>

            {lines.length === 0 ? (
              <div className="mt-4 rounded-lg border-2 border-dashed border-char-900/20 p-8 text-center">
                <p className="font-hand text-xl text-ketchup-500">
                  Your bag's empty.
                </p>
                <p className="mt-1 text-char-800/80">
                  Head to the menu or pick something from the list.
                </p>
                <LinkButton href="/menu" className="mt-4" variant="secondary">
                  Browse the menu
                </LinkButton>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-char-900/10">
                {lines.map((line) => (
                  <li key={line.itemId} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg uppercase">
                          {line.name}
                        </p>
                        <p className="text-sm text-char-800/80">
                          {money(line.price)} each
                        </p>
                      </div>
                      <p className="font-display text-lg text-ketchup-600">
                        {money(line.price * line.quantity)}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center rounded-md border border-char-900/15">
                        <button
                          aria-label="Decrease quantity"
                          className="h-9 w-9 text-lg hover:bg-char-900/5"
                          onClick={() =>
                            setQuantity(line.itemId, line.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          aria-label="Increase quantity"
                          className="h-9 w-9 text-lg hover:bg-char-900/5"
                          onClick={() =>
                            setQuantity(line.itemId, line.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => remove(line.itemId)}
                        className="text-sm text-ketchup-600 underline underline-offset-4"
                      >
                        Remove
                      </button>
                      <input
                        type="text"
                        placeholder="Notes (no onion, well-done, etc.)"
                        value={line.notes ?? ""}
                        onChange={(e) => setNotes(line.itemId, e.target.value)}
                        className="ml-auto w-full max-w-xs rounded-md border border-char-900/15 px-3 py-2 text-sm placeholder:text-char-800/40"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 space-y-1 border-t border-char-900/10 pt-4 text-right">
              <p className="text-sm text-char-800/80">
                Subtotal: {money(totals.subtotal)}
              </p>
              <p className="text-sm text-char-800/80">
                Tax: {money(totals.tax)}
              </p>
              <p className="font-display text-2xl uppercase">
                Total: {money(totals.total)}
              </p>
            </div>
          </section>

          {/* Checkout form */}
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 shadow-paper sm:p-6"
          >
            <h2 className="font-display text-2xl uppercase">
              Who's picking up?
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Your name"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                required
                placeholder="Jane Doe"
              />
              <Field
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })}
                required
                placeholder="(407) 555-0132"
              />
              <Field
                label="Email (optional)"
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
                placeholder="jane@example.com"
              />
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-char-800">
                  Pickup time
                </label>
                <select
                  value={form.pickupTime}
                  onChange={(e) =>
                    setForm({ ...form, pickupTime: e.target.value })
                  }
                  className="mt-1 rounded-md border border-char-900/15 bg-white px-3 py-2"
                >
                  <option value="ASAP">As soon as possible</option>
                  <option value="15 min">In 15 minutes</option>
                  <option value="30 min">In 30 minutes</option>
                  <option value="45 min">In 45 minutes</option>
                  <option value="1 hour">In about an hour</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm font-semibold text-char-800">
                Order notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Allergies, extra napkins, anything we should know."
                className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
              />
            </div>

            {error && (
              <p className="mt-4 rounded-md bg-ketchup-500/10 px-3 py-2 text-sm text-ketchup-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-char-800/80">
                You'll pay at the window — cash or card. We'll confirm by phone
                if we need to.
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit || submitting}
              >
                {submitting ? "Sending…" : `Place order · ${money(totals.total)}`}
              </Button>
            </div>
          </form>
        </div>

        {/* RIGHT: quick-add panel */}
        <aside className="space-y-4">
          <div className="rounded-2xl bg-char-900 p-5 text-cream-50">
            <p className="font-hand text-lg text-mustard-300">Quick add</p>
            <h3 className="font-display text-xl uppercase">
              Forgot anything?
            </h3>
            <p className="mt-1 text-sm text-cream-100/80">
              Tap to toss it in. You can adjust quantities on the left.
            </p>
          </div>

          <ul className="grid gap-3">
            {quickAdds.slice(0, 8).map((item) => (
              <QuickAddRow key={item.id} item={item} />
            ))}
          </ul>
          <Link
            href="/menu"
            className={clsx(
              "block text-center font-display text-sm uppercase tracking-wide text-char-800",
              "underline underline-offset-4",
            )}
          >
            See the full menu →
          </Link>
        </aside>
      </div>
    </div>
  );
}

function QuickAddRow({ item }: { item: Menu["categories"][number]["items"][number] }) {
  const add = useCart((s) => s.add);
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-char-900/10 bg-cream-50 p-3">
      <div className="min-w-0">
        <p className="truncate font-display uppercase">{item.name}</p>
        <p className="text-xs text-char-800/70">{money(item.price)}</p>
      </div>
      <button
        onClick={() => add(item, 1)}
        className="rounded-md bg-mustard-300 px-3 py-1.5 font-display text-xs uppercase tracking-wide hover:bg-mustard-400"
      >
        + Add
      </button>
    </li>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col">
      <label className="text-sm font-semibold text-char-800">
        {label}
        {required && <span className="text-ketchup-500"> *</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="mt-1 rounded-md border border-char-900/15 bg-white px-3 py-2"
      />
    </div>
  );
}
