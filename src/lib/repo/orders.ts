/**
 * Orders repository.
 *
 * Server-only. All order reads/writes go through here so the public
 * order route, the confirmation page, and the admin queue all see the
 * same shape and the same status vocabulary.
 *
 * Status mapping
 * --------------
 *   DB enum (Prisma) is UPPER_SNAKE: PENDING, ACCEPTED, PREPARING, …
 *   UI type (`OrderStatus` in src/types) is lowercase: pending, …
 * We translate at the boundary so the DB gets an enum value and the UI
 * gets ergonomic strings.
 */
import { OrderStatus as PrismaOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { CartLine, Order, OrderStatus } from "@/types";

function centsToDollars(cents: number | null | undefined): number {
  return cents == null ? 0 : cents / 100;
}

function dollarsToCents(dollars: number | null | undefined): number | null {
  if (dollars == null || Number.isNaN(dollars)) return null;
  return Math.round(dollars * 100);
}

export function toPrismaStatus(s: OrderStatus): PrismaOrderStatus {
  switch (s) {
    case "pending":
      return PrismaOrderStatus.PENDING;
    case "accepted":
      return PrismaOrderStatus.ACCEPTED;
    case "preparing":
      return PrismaOrderStatus.PREPARING;
    case "ready":
      return PrismaOrderStatus.READY;
    case "completed":
      return PrismaOrderStatus.COMPLETED;
    case "cancelled":
      return PrismaOrderStatus.CANCELLED;
  }
}

export function fromPrismaStatus(s: PrismaOrderStatus): OrderStatus {
  switch (s) {
    case PrismaOrderStatus.PENDING:
      return "pending";
    case PrismaOrderStatus.ACCEPTED:
      return "accepted";
    case PrismaOrderStatus.PREPARING:
      return "preparing";
    case PrismaOrderStatus.READY:
      return "ready";
    case PrismaOrderStatus.COMPLETED:
      return "completed";
    case PrismaOrderStatus.CANCELLED:
      return "cancelled";
  }
}

type OrderRow = Awaited<
  ReturnType<
    typeof prisma.order.findUnique<{ include: { lines: true } }>
  >
>;

function rowToOrder(row: NonNullable<OrderRow>): Order {
  const lines: CartLine[] = row.lines
    .sort((a, b) => a.position - b.position)
    .map((l) => ({
      itemId: l.itemId ?? "",
      name: l.name,
      price: centsToDollars(l.priceCents),
      quantity: l.quantity,
      notes: l.notes ?? undefined,
    }));

  const subtotal = centsToDollars(row.subtotalCents);
  const tax = centsToDollars(row.taxCents);
  const total = centsToDollars(row.totalCents);

  return {
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    customer: {
      name: row.customerName,
      phone: row.customerPhone,
      email: row.customerEmail ?? undefined,
    },
    pickupTime: row.pickupTime,
    lines,
    subtotal,
    tax,
    total,
    notes: row.notes ?? undefined,
    status: fromPrismaStatus(row.status),
  };
}

// ---------------------------------------------------------------------------
// Read
// ---------------------------------------------------------------------------

/** Most recent first, newest-on-top for the admin queue + dashboard. */
export async function listOrders(limit = 500): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    include: { lines: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(rowToOrder);
}

export async function getOrder(id: string): Promise<Order | null> {
  const row = await prisma.order.findUnique({
    where: { id },
    include: { lines: true },
  });
  return row ? rowToOrder(row) : null;
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------

/**
 * Input for createOrder — matches what the /api/orders route builds
 * after it has re-priced lines against the live menu. Prices here are
 * already in dollars; we snapshot them as cents.
 */
export type CreateOrderInput = {
  id: string;
  customer: { name: string; phone: string; email?: string };
  pickupTime: string;
  notes?: string;
  lines: Array<{
    itemId: string;
    name: string;
    price: number | null;
    quantity: number;
    notes?: string;
  }>;
  subtotal: number;
  tax: number | null;
  total: number | null;
  status?: OrderStatus;
};

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const created = await prisma.order.create({
    data: {
      id: input.id,
      status: toPrismaStatus(input.status ?? "pending"),
      customerName: input.customer.name,
      customerPhone: input.customer.phone,
      customerEmail: input.customer.email ?? null,
      pickupTime: input.pickupTime,
      notes: input.notes ?? null,
      subtotalCents: dollarsToCents(input.subtotal) ?? 0,
      taxCents: dollarsToCents(input.tax ?? null),
      totalCents: dollarsToCents(input.total ?? null),
      lines: {
        create: input.lines.map((l, idx) => ({
          itemId: l.itemId,
          name: l.name,
          priceCents: dollarsToCents(l.price),
          quantity: l.quantity,
          notes: l.notes ?? null,
          position: idx,
        })),
      },
    },
    include: { lines: true },
  });
  return rowToOrder(created);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  await prisma.order.update({
    where: { id },
    data: { status: toPrismaStatus(status) },
  });
}
