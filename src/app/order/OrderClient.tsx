"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import clsx from "clsx";
import type { Menu, SiteConfig } from "@/types";
import { cartTotals, useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { getOpenStatus, prettyTime } from "@/lib/hours";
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
    lines.length > 0 &&
    form.name.trim().length > 1 &&
    form.phone.trim().length >= 7;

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
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:pb-16">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="font-hand text-base text-ketchup-500 sm:text-lg">
            Pickup order
          </p>
          <h1 className="mt-1 font-display text-3xl uppercase leading-tight xs:text-4xl sm:text-5xl">
            Build your order
          </h1>
          <p className="mt-2 max-w-xl text-sm text-char-800/90 sm:text-base">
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

      <div className="mt-8 grid gap-6 sm:mt-10 lg:grid-cols-[1.2fr,1fr] lg:gap-10">
        {/* LEFT: cart + checkout */}
        <div className="min-w-0">
          <section className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-4 shadow-paper sm:p-6">
            <h2 className="font-display text-xl uppercase sm:text-2xl">
              Your order
            </h2>

            {lines.length === 0 ? (
              <div className="mt-4 rounded-lg border-2 border-dashed border-char-900/20 p-6 text-center sm:p-8">
                <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
                  Your bag's empty.
                </p>
                <p className="mt-1 text-sm text-char-800/80 sm:text-base">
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
                      <div className="min-w-0">
                        <p className="font-display text-base uppercase sm:text-lg">
                          {line.name}
                        </p>
                        <p className="text-xs text-char-800/80 sm:text-sm">
                          {money(line.price)} each
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-base text-ketchup-600 sm:text-lg">
                        {money((line.price ?? 0) * line.quantity)}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                      <div className="inline-flex items-center rounded-md border border-char-900/15">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          className="h-10 w-10 text-lg hover:bg-char-900/5"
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
                          type="button"
                          aria-label="Increase quantity"
                          className="h-10 w-10 text-lg hover:bg-char-900/5"
                          onClick={() =>
                            setQuantity(line.itemId, line.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.itemId)}
                        className="min-h-[40px] rounded-md px-2 text-sm text-ketchup-600 underline underline-offset-4 hover:bg-ketchup-500/5"
                      >
                        Remove
                      </button>
                      <input
                        type="text"
                        placeholder="Notes (no onion, well-done, etc.)"
                        value={line.notes ?? ""}
                        onChange={(e) => setNotes(line.itemId, e.target.value)}
                        className="mt-2 w-full rounded-md border border-char-900/15 px-3 py-2 text-sm placeholder:text-char-800/40 sm:ml-auto sm:mt-0 sm:max-w-xs"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 space-y-1 border-t border-char-900/10 pt-4 text-right sm:mt-6">
              <p className="text-sm text-char-800/80">
                Subtotal: {money(totals.subtotal)}
              </p>
              <p className="text-sm text-char-800/80">
                Tax: {money(totals.tax)}
              </p>
              <p className="font-display text-xl uppercase sm:text-2xl">
                Total: {money(totals.total)}
              </p>
            </div>
          </section>

          {/* Checkout form */}
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border-2 border-char-900/10 bg-cream-50 p-4 shadow-paper sm:p-6"
          >
            <h2 className="font-display text-xl uppercase sm:text-2xl">
              Who's picking up?
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Your name"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                required
                placeholder="Jane Doe"
                autoComplete="name"
              />
              <Field
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })}
                required
                placeholder="(407) 555-0132"
                autoComplete="tel"
                inputMode="tel"
              />
              <Field
                label="Email (optional)"
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
                placeholder="jane@example.com"
                autoComplete="email"
                inputMode="email"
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
                  className="mt-1 min-h-[44px] w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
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

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <p className="text-sm text-char-800/80 sm:max-w-sm">
                You'll pay at the window — cash or card. We'll confirm by phone
                if we need to.
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit || submitting}
                className="w-full justify-center sm:w-auto"
              >
                {submitting
                  ? "Sending…"
                  : `Place order · ${money(totals.total)}`}
              </Button>
            </div>
          </form>
        </div>

        {/* RIGHT: quick-add panel */}
        <aside className="min-w-0 space-y-4">
          <div className="rounded-2xl bg-char-900 p-5 text-cream-50">
            <p className="font-hand text-base text-mustard-300 sm:text-lg">
              Quick add
            </p>
            <h3 className="font-display text-lg uppercase sm:text-xl">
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

      {/* Sticky total bar — visible on phones when there's something in the
          cart so the user always knows how to pay and how much. */}
      {lines.length > 0 && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-char-900/10 bg-cream-50/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur supports-[backdrop-filter]:bg-cream-50/80 lg:hidden"
          style={{ paddingBottom: "calc(0.75rem + var(--safe-bottom))" }}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-char-800/70">
                {totals.subtotal > 0
                  ? `${lines.reduce((a, l) => a + l.quantity, 0)} item${lines.length === 1 ? "" : "s"}`
                  : "Cart"}
              </p>
              <p className="font-display text-lg uppercase leading-tight">
                Total {money(totals.total)}
              </p>
            </div>
            <a
              href="#checkout"
              onClick={(e) => {
                e.preventDefault();
                document
                  .querySelector("form")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-ketchup-500 px-4 font-display text-sm uppercase tracking-wide text-cream-50 shadow-diner"
            >
              Check out
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function QuickAddRow({
  item,
}: {
  item: Menu["categories"][number]["items"][number];
}) {
  const add = useCart((s) => s.add);
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-char-900/10 bg-cream-50 p-3">
      <div className="min-w-0">
        <p className="truncate font-display text-sm uppercase sm:text-base">
          {item.name}
        </p>
        <p className="text-xs text-char-800/70">{money(item.price)}</p>
      </div>
      <button
        type="button"
        onClick={() => add(item, 1)}
        className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-md bg-mustard-300 px-3 font-display text-xs uppercase tracking-wide hover:bg-mustard-400"
        aria-label={`Add ${item.name}`}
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
  autoComplete,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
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
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="mt-1 min-h-[44px] w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
      />
    </div>
  );
}
