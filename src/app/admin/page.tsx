import Link from "next/link";
import { getMenu, getOrders, getSite } from "@/lib/data";
import { getOpenStatus } from "@/lib/hours";
import { money } from "@/lib/format";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const [site, menu, orders] = await Promise.all([
    getSite(),
    getMenu(),
    getOrders(),
  ]);
  const status = getOpenStatus(site);

  const itemCount = menu.categories.reduce((s, c) => s + c.items.length, 0);
  const soldOut = menu.categories
    .flatMap((c) => c.items)
    .filter((i) => !i.available);

  const recent = orders.orders.slice(0, 5);

  return (
    <AdminShell>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Right now" kicker="Shop status">
          <p
            className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
              status.isOpen
                ? "bg-green-100 text-green-900"
                : "bg-char-900/10 text-char-800"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                status.isOpen ? "bg-green-600" : "bg-char-700"
              }`}
            />
            {status.label}
          </p>
          <p className="mt-3 text-sm text-char-800/80">
            Edit this week's hours or leave a closing note.
          </p>
          <Link
            href="/admin/hours"
            className="mt-3 inline-block text-sm font-semibold underline underline-offset-4"
          >
            Update hours →
          </Link>
        </Card>

        <Card title={`${itemCount} items`} kicker="Menu">
          <p className="mt-2 text-sm text-char-800/80">
            {menu.categories.length} categories · {menu.specials.length}{" "}
            specials
          </p>
          {soldOut.length > 0 && (
            <p className="mt-2 rounded-md bg-mustard-100 px-2 py-1 text-xs">
              Sold out: {soldOut.map((i) => i.name).join(", ")}
            </p>
          )}
          <Link
            href="/admin/menu"
            className="mt-3 inline-block text-sm font-semibold underline underline-offset-4"
          >
            Edit the menu →
          </Link>
        </Card>

        <Card title={`${orders.orders.length} orders`} kicker="Pickup queue">
          <p className="mt-2 text-sm text-char-800/80">
            Showing most recent. Full queue in the orders tab.
          </p>
          <Link
            href="/admin/orders"
            className="mt-3 inline-block text-sm font-semibold underline underline-offset-4"
          >
            Open orders →
          </Link>
        </Card>

        <section className="col-span-full rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
          <h2 className="font-display text-xl uppercase">Recent orders</h2>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-char-800/70">
              No orders yet. Place a test one from the public site.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-char-900/10">
              {recent.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-display uppercase">
                      {o.id} · {o.customer.name}
                    </p>
                    <p className="text-xs text-char-800/70">
                      {o.lines.length} items · pickup {o.pickupTime} ·{" "}
                      {new Date(o.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="font-display text-ketchup-600">
                    {money(o.total)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}

function Card({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
      <p className="font-hand text-lg text-ketchup-500">{kicker}</p>
      <h2 className="font-display text-2xl uppercase">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
