import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrders, updateOrderStatus } from "@/lib/data";
import AdminShell from "@/components/AdminShell";
import { money } from "@/lib/format";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

async function setStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as Order["status"];
  await updateOrderStatus(id, status);
  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}

const STATUS_LABELS: Record<Order["status"], string> = {
  new: "New",
  in_progress: "On the grill",
  ready: "Ready for pickup",
  picked_up: "Picked up",
  canceled: "Canceled",
};

export default async function AdminOrders() {
  const orders = (await getOrders()).orders;
  const active = orders.filter(
    (o) => o.status !== "picked_up" && o.status !== "canceled",
  );
  const done = orders.filter(
    (o) => o.status === "picked_up" || o.status === "canceled",
  );

  return (
    <AdminShell>
      <div>
        <h2 className="font-display text-2xl uppercase">Pickup orders</h2>
        <p className="mt-1 text-char-800/80">
          Orders placed through the site. For real production use, pipe this
          into your POS or a text-alert service.
        </p>

        <h3 className="mt-8 font-display text-xl uppercase">
          Active ({active.length})
        </h3>
        <OrderList orders={active} onSetStatus={setStatus} />

        <h3 className="mt-10 font-display text-xl uppercase">
          Recent ({done.length})
        </h3>
        <OrderList orders={done} onSetStatus={setStatus} dim />
      </div>
    </AdminShell>
  );
}

function OrderList({
  orders,
  onSetStatus,
  dim = false,
}: {
  orders: Order[];
  onSetStatus: (fd: FormData) => void;
  dim?: boolean;
}) {
  if (orders.length === 0)
    return (
      <p className="mt-3 text-sm text-char-800/60">No orders in this bucket.</p>
    );

  return (
    <ul className="mt-4 space-y-3">
      {orders.map((o) => (
        <li
          key={o.id}
          className={`rounded-2xl border-2 border-char-900/10 bg-cream-50 p-4 ${
            dim ? "opacity-75" : ""
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg uppercase">
                {o.id} · {o.customer.name}
              </p>
              <p className="text-xs text-char-800/70">
                {new Date(o.createdAt).toLocaleString()} · pickup{" "}
                {o.pickupTime} · {o.customer.phone}
              </p>
            </div>
            <p className="font-display text-lg text-ketchup-600">
              {money(o.total)}
            </p>
          </div>

          <ul className="mt-3 text-sm">
            {o.lines.map((l) => (
              <li key={l.itemId}>
                • {l.quantity}× {l.name}
                {l.notes && (
                  <span className="ml-1 italic text-char-800/70">
                    ({l.notes})
                  </span>
                )}
              </li>
            ))}
          </ul>

          {o.notes && (
            <p className="mt-2 rounded-md bg-mustard-100 px-2 py-1 text-sm">
              Order note: {o.notes}
            </p>
          )}

          <form action={onSetStatus} className="mt-3 flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={o.id} />
            <label className="text-sm">
              <span className="font-semibold">Status:</span>{" "}
              <select
                name="status"
                defaultValue={o.status}
                className="rounded-md border border-char-900/15 bg-white px-2 py-1"
              >
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button className="rounded-md bg-char-900 px-3 py-1.5 text-sm text-cream-50">
              Update
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
