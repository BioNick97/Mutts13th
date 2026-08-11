/**
 * Public "place an order" endpoint.
 *
 * The client posts items by id + quantity. We:
 *   1. Re-price each line against the live DB menu (never trust the
 *      client — a tampered payload could otherwise cheat totals or
 *      buy a sold-out item).
 *   2. Compute subtotal, tax, and total server-side.
 *   3. Persist the order via the repository layer.
 *   4. Return the id + total so the client can navigate to the
 *      confirmation page.
 */
import { NextResponse } from "next/server";
import * as repo from "@/lib/repo";
import { TAX_RATE } from "@/lib/cart";
import { isOnlineOrderingAvailable } from "@/lib/ordering";
import type { CartLine, OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

type PostBody = {
  customer?: { name?: string; phone?: string; email?: string };
  pickupTime?: string;
  notes?: string;
  lines?: Array<{
    itemId: string;
    quantity: number;
    notes?: string;
  }>;
};

export async function POST(req: Request) {
  const menu = await repo.menu.getMenu();
  if (!isOnlineOrderingAvailable(menu)) {
    return new NextResponse("Online ordering is not currently available.", {
      status: 503,
    });
  }

  let body: PostBody;
  try {
    body = await req.json();
  } catch {
    return new NextResponse("Invalid JSON", { status: 400 });
  }

  const name = body.customer?.name?.trim();
  const phone = body.customer?.phone?.trim();
  if (!name || !phone) {
    return new NextResponse("Name and phone are required.", { status: 400 });
  }
  if (!body.lines || body.lines.length === 0) {
    return new NextResponse("Your cart is empty.", { status: 400 });
  }

  // Re-price server-side. One round trip per line keeps the code
  // readable and these carts are never large; worst case we tighten
  // this into a single `IN (…)` query later.
  const priced: CartLine[] = [];
  for (const l of body.lines) {
    const item = await repo.menu.findOrderableById(l.itemId);
    if (!item) continue;
    if (!item.available) {
      return new NextResponse(`Sorry, ${item.name} just sold out.`, {
        status: 409,
      });
    }
    if (item.price == null) {
      return new NextResponse(
        `${item.name} is not available for online ordering yet.`,
        { status: 409 },
      );
    }
    const qty = Math.max(1, Math.min(99, Math.floor(l.quantity)));
    priced.push({
      itemId: l.itemId,
      name: item.name,
      price: item.price,
      quantity: qty,
      notes: l.notes,
    });
  }

  if (priced.length === 0) {
    return new NextResponse("Nothing in that order is available.", {
      status: 400,
    });
  }

  const subtotal = priced.reduce(
    (s, l) => s + (l.price ?? 0) * l.quantity,
    0,
  );
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const order = await repo.orders.createOrder({
    id: makeOrderId(),
    customer: {
      name,
      phone,
      email: body.customer?.email?.trim() || undefined,
    },
    pickupTime: body.pickupTime || "ASAP",
    notes: body.notes?.trim() || undefined,
    lines: priced,
    subtotal,
    tax,
    total,
    status: "pending" as OrderStatus,
  });

  return NextResponse.json({ id: order.id, total: order.total });
}

function makeOrderId(): string {
  // 3 letters + 3 digits — friendly on the phone. "ABC-123"
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ";
  const digits = "0123456789";
  let s = "";
  for (let i = 0; i < 3; i++)
    s += letters[Math.floor(Math.random() * letters.length)];
  s += "-";
  for (let i = 0; i < 3; i++)
    s += digits[Math.floor(Math.random() * digits.length)];
  return s;
}
