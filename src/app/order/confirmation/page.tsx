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
      <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6 sm:py-16">
        <h1 className="font-display text-3xl uppercase xs:text-4xl">
          We lost your ticket
        </h1>
        <p className="mt-3 text-sm text-char-800/90 sm:text-base">
          Can't find that order. If you just placed it, give us a holler and
          we'll sort it.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 xs:flex-row xs:flex-wrap">
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-ketchup-500 px-4 py-2.5 font-display uppercase text-cream-50"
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
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="rounded-2xl border-2 border-mustard-400 bg-mustard-50 p-5 text-center shadow-paper sm:p-6">
        <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
          Order received
        </p>
        <h1 className="mt-1 font-display text-3xl uppercase xs:text-4xl">
          Thanks, {order.customer.name.split(" ")[0]}! 🍔
        </h1>
        <p className="mt-2 text-sm text-char-800/90 sm:text-base">
          We're starting on your order now. Pickup:{" "}
          <strong>{order.pickupTime}</strong>. If we need to confirm anything
          we'll ring you at {order.customer.phone}.
        </p>
        <p className="mt-3 font-hand text-base text-char-800 sm:text-lg">
          Ticket{" "}
          <span className="inline-block rounded bg-char-900 px-2 py-0.5 text-cream-50">
            {order.id}
          </span>
        </p>
      </div>

      <section className="mt-6 rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 sm:mt-8 sm:p-6">
        <h2 className="font-display text-xl uppercase sm:text-2xl">
          Your order
        </h2>
        <ul className="mt-3 divide-y divide-char-900/10">
          {order.lines.map((l) => (
            <li
              key={l.itemId}
              className="flex items-start justify-between gap-3 py-3"
            >
              <span className="min-w-0">
                <span className="font-semibold">{l.quantity}×</span> {l.name}
                {l.notes && (
                  <span className="ml-1 text-sm italic text-char-800/70">
                    ({l.notes})
                  </span>
                )}
              </span>
              <span className="shrink-0 font-display text-ketchup-600">
                {money((l.price ?? 0) * l.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-char-900/10 pt-3 text-right text-sm">
          <p>Subtotal: {money(order.subtotal)}</p>
          <p>Tax: {money(order.tax)}</p>
          <p className="font-display text-lg uppercase sm:text-xl">
            Total due at pickup: {money(order.total)}
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-char-900 p-5 text-cream-50 sm:p-6">
        <p className="font-hand text-base text-mustard-300 sm:text-lg">
          Where to grab it
        </p>
        <p className="mt-1 font-display text-lg uppercase sm:text-xl">
          {site.location.line1}
        </p>
        <p className="text-sm text-cream-100/80 sm:text-base">
          {site.location.line2}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a
            href={site.location.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-mustard-300 px-4 py-2.5 font-display uppercase text-char-900"
          >
            📍 Directions
          </a>
          <a
            href={site.contact.phoneHref}
            className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-cream-50/30 px-4 py-2.5 font-display uppercase"
          >
            📞 Call the shop
          </a>
          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 font-display uppercase text-cream-100/80 sm:ml-auto"
          >
            Order again →
          </Link>
        </div>
      </section>
    </div>
  );
}
