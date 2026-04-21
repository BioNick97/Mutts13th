import { NextResponse } from "next/server";
import { appendOrder, getMenu } from "@/lib/data";
import { TAX_RATE } from "@/lib/cart";
import type { CartLine, Order } from "@/types";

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

  // Re-price server-side using the menu (never trust client prices).
  const menu = await getMenu();
  const byId = new Map<string, { name: string; price: number; available: boolean }>();
  for (const cat of menu.categories)
    for (const i of cat.items) byId.set(i.id, i);
  for (const s of menu.specials) byId.set(s.id, s);

  const priced: CartLine[] = [];
  for (const l of body.lines) {
    const item = byId.get(l.itemId);
    if (!item) continue;
    if (!item.available) {
      return new NextResponse(`Sorry, ${item.name} just sold out.`, {
        status: 409,
      });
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

  const subtotal = priced.reduce((s, l) => s + l.price * l.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const order: Order = {
    id: makeOrderId(),
    createdAt: new Date().toISOString(),
    customer: {
      name,
      phone,
      email: body.customer?.email?.trim() || undefined,
    },
    pickupTime: body.pickupTime || "ASAP",
    lines: priced,
    subtotal,
    tax,
    total,
    notes: body.notes,
    status: "new",
  };

  await appendOrder(order);
  return NextResponse.json({ id: order.id, total: order.total });
}

function makeOrderId(): string {
  // 4 letters + 3 digits — friendly on the phone. "MUTT-A3K"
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
