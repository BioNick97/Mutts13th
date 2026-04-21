/**
 * File-backed "CMS".
 *
 * Keeps everything in /data/*.json so the owner's content lives next to the
 * code, can be edited via the admin dashboard, and is trivial to back up.
 *
 * These helpers are server-only. Import from server components / route handlers.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Menu, OrdersFile, SiteConfig } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const SITE_PATH = path.join(DATA_DIR, "site.json");
const MENU_PATH = path.join(DATA_DIR, "menu.json");
const ORDERS_PATH = path.join(DATA_DIR, "orders.json");

async function readJson<T>(p: string): Promise<T> {
  const raw = await fs.readFile(p, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson<T>(p: string, value: T): Promise<void> {
  // Pretty-print so the files are owner-readable on GitHub.
  const tmp = `${p}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2) + "\n", "utf8");
  await fs.rename(tmp, p);
}

// --- Site ---------------------------------------------------------------

export function getSite(): Promise<SiteConfig> {
  return readJson<SiteConfig>(SITE_PATH);
}

export function saveSite(site: SiteConfig): Promise<void> {
  return writeJson(SITE_PATH, site);
}

// --- Menu ---------------------------------------------------------------

export function getMenu(): Promise<Menu> {
  return readJson<Menu>(MENU_PATH);
}

export function saveMenu(menu: Menu): Promise<void> {
  return writeJson(MENU_PATH, menu);
}

// --- Orders -------------------------------------------------------------

export async function getOrders(): Promise<OrdersFile> {
  try {
    return await readJson<OrdersFile>(ORDERS_PATH);
  } catch {
    return { orders: [] };
  }
}

export async function appendOrder(
  order: OrdersFile["orders"][number],
): Promise<void> {
  const current = await getOrders();
  current.orders.unshift(order);
  // Keep the file from growing forever in this demo. The owner's POS
  // should be the system of record in production.
  current.orders = current.orders.slice(0, 500);
  await writeJson(ORDERS_PATH, current);
}

export async function updateOrderStatus(
  id: string,
  status: OrdersFile["orders"][number]["status"],
): Promise<void> {
  const current = await getOrders();
  const idx = current.orders.findIndex((o) => o.id === id);
  if (idx === -1) return;
  current.orders[idx] = { ...current.orders[idx], status };
  await writeJson(ORDERS_PATH, current);
}
