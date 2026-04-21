import Link from "next/link";
import { getOrders, getSite } from "@/lib/data";
import { money } from "@/lib/format";
import { LinkButton } from "@/components/Button";

export const dynamic = "force-dynamic";

type Props = { searchParams: { id?: string } };

export default async function ConfirmationPage({ searchParams }: Props) {
  const [site, ordersFile] = await Promise.all([getSite(), getOrders()]);
  const order = ordersFile.orders.find((o) => o.id === searchParams.id);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-4xl uppercase">We lost your ticket</h1>
        <p className="mt-3 text-char-800/90">
          Can't find that order. If you just placed it, give us a holler and
          we'll sort it.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center gap-2 rounded-md bg-ketchup-500 px-4 py-2 font-display uppercase text-cream-50"
          >
            📞 {site.contact.phone}
          </a>
          <LinkButton href="/order" variant="secondary">
            Start a new order
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-2xl border-2 border-mustard-400 bg-mustard-50 p-6 text-center shadow-paper">
        <p className="font-hand text-xl text-ketchup-500">Order received</p>
        <h1 className="mt-1 font-display text-4xl uppercase">
          Thanks, {order.customer.name.split(" ")[0]}! 🍔
        </h1>
        <p className="mt-2 text-char-800/90">
          We're starting on your order now. Pickup: <strong>{order.pickupTime}</strong>.
          If we need to confirm anything we'll ring you at {order.customer.phone}.
        </p>
        <p className="mt-3 font-hand text-lg text-char-800">
          Ticket <span className="rounded bg-char-900 px-2 py-0.5 text-cream-50">
            {order.id}
          </span>
        </p>
      </div>

      <section className="mt-8 rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
        <h2 className="font-display text-2xl uppercase">Your order</h2>
        <ul className="mt-3 divide-y divide-char-900/10">
          {order.lines.map((l) => (
            <li
              key={l.itemId}
              className="flex items-center justify-between py-3"
            >
              <span>
                <span className="font-semibold">{l.quantity}×</span> {l.name}
                {l.notes && (
                  <span className="ml-1 text-sm italic text-char-800/70">
                    ({l.notes})
                  </span>
                )}
              </span>
              <span className="font-display text-ketchup-600">
                {money(l.price * l.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-char-900/10 pt-3 text-right text-sm">
          <p>Subtotal: {money(order.subtotal)}</p>
          <p>Tax: {money(order.tax)}</p>
          <p className="font-display text-xl uppercase">
            Total due at pickup: {money(order.total)}
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-char-900 p-6 text-cream-50">
        <p className="font-hand text-lg text-mustard-300">Where to grab it</p>
        <p className="mt-1 font-display text-xl uppercase">
          {site.location.line1}
        </p>
        <p className="text-cream-100/80">{site.location.line2}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={site.location.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-mustard-300 px-4 py-2 font-display uppercase text-char-900"
          >
            📍 Directions
          </a>
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center gap-2 rounded-md border-2 border-cream-50/30 px-4 py-2 font-display uppercase"
          >
            📞 Call the shop
          </a>
          <Link
            href="/menu"
            className="ml-auto inline-flex items-center gap-2 rounded-md px-4 py-2 font-display uppercase text-cream-100/80"
          >
            Order again →
          </Link>
        </div>
      </section>
    </div>
  );
}
