/**
 * Backwards-compatible data facade.
 *
 * This module used to read/write JSON files in /data. Those files are
 * now seed input only — runtime data lives in Postgres and is served
 * through the repository layer at `src/lib/repo/*`.
 *
 * The original function shapes (`getSite`, `getMenu`, `getOrders`, etc.)
 * are preserved here so existing callers (pages, API routes, admin
 * server actions) don't have to change their imports. New code should
 * prefer importing from `@/lib/repo` directly for narrower, more
 * purposeful operations (e.g. `site.updateHours`, `menu.setItemAvailability`).
 */
import {
  getSite as repoGetSite,
  saveSite as repoSaveSite,
} from "@/lib/repo/site";
import {
  getMenu as repoGetMenu,
  saveMenu as repoSaveMenu,
} from "@/lib/repo/menu";
import {
  listOrders,
  createOrder,
  updateOrderStatus as repoUpdateOrderStatus,
} from "@/lib/repo/orders";
import type { Menu, Order, OrdersFile, SiteConfig } from "@/types";

// --- Site ---------------------------------------------------------------

export function getSite(): Promise<SiteConfig> {
  return repoGetSite();
}

export function saveSite(site: SiteConfig): Promise<void> {
  return repoSaveSite(site);
}

// --- Menu ---------------------------------------------------------------

export function getMenu(): Promise<Menu> {
  return repoGetMenu();
}

export function saveMenu(menu: Menu): Promise<void> {
  return repoSaveMenu(menu);
}

// --- Orders -------------------------------------------------------------

export async function getOrders(): Promise<OrdersFile> {
  const orders = await listOrders();
  return { orders };
}

/**
 * Shim over the old `appendOrder(order)` API. The repository layer
 * takes a slightly different shape (see `CreateOrderInput`), but the
 * projection from the previous `Order` object is trivial.
 */
export async function appendOrder(order: Order): Promise<void> {
  await createOrder({
    id: order.id,
    customer: order.customer,
    pickupTime: order.pickupTime,
    notes: order.notes,
    lines: order.lines.map((l) => ({
      itemId: l.itemId,
      name: l.name,
      price: l.price,
      quantity: l.quantity,
      notes: l.notes,
    })),
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    status: order.status,
  });
}

export function updateOrderStatus(
  id: string,
  status: Order["status"],
): Promise<void> {
  return repoUpdateOrderStatus(id, status);
}
