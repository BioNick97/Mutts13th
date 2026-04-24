/**
 * Menu repository.
 *
 * Server-only. Reads the live menu (categories, items, specials) and
 * returns it in the `Menu` shape the UI already consumes, hiding the
 * cents/dollars conversion and the Prisma row noise.
 *
 * Price representation:
 *   DB  : priceCents: Int?   (nullable — price may not be set yet)
 *   UI  : price: number | null  (dollars, or null for "no price shown")
 *
 * We deliberately surface null prices rather than 0 so the UI can tell
 * "no price set" from "actually free". `money(null)` returns "" and
 * MenuCard already guards on `price != null`.
 */
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Menu, MenuCategory, MenuItem } from "@/types";

function centsToDollars(cents: number | null): number | null {
  return cents == null ? null : cents / 100;
}

function dollarsToCents(dollars: number | null | undefined): number | null {
  if (dollars == null || Number.isNaN(dollars)) return null;
  return Math.round(dollars * 100);
}

type ItemRow = Prisma.MenuItemGetPayload<{
  include: { tags: { include: { tag: true } } };
}>;

function itemRowToUI(row: ItemRow): MenuItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    // See note above re: nullability.
    price: centsToDollars(row.priceCents),
    available: row.available,
    tags: row.tags.length > 0 ? row.tags.map((t) => t.tag.slug) : undefined,
  };
}

/**
 * Load the complete menu as one object. Archived rows are filtered out
 * so the customer-facing site doesn't accidentally show retired items.
 * Ordering honors the `position` columns so admins can drag to reorder.
 */
export async function getMenu(): Promise<Menu> {
  const [categoryRows, specialRows] = await Promise.all([
    prisma.menuCategory.findMany({
      where: { archived: false },
      orderBy: { position: "asc" },
      include: {
        items: {
          where: { archived: false },
          orderBy: { position: "asc" },
          include: { tags: { include: { tag: true } } },
        },
        modifiers: { orderBy: { position: "asc" } },
      },
    }),
    prisma.special.findMany({
      where: { archived: false },
      orderBy: { position: "asc" },
    }),
  ]);

  const categories: MenuCategory[] = categoryRows.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description ?? undefined,
    note: c.note ?? undefined,
    addons: c.modifiers.length ? c.modifiers.map((m) => m.name) : undefined,
    items: c.items.map(itemRowToUI),
  }));

  const specials: MenuItem[] = specialRows.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    price: centsToDollars(s.priceCents) as number,
    available: s.available,
  }));

  return { categories, specials };
}

/**
 * Replace the complete menu with the payload from the admin editor.
 *
 * Uses a transaction + soft-delete pattern: existing categories/items
 * that aren't in the payload are archived rather than deleted so prior
 * orders keep resolving their FKs. Items that re-appear get un-archived.
 */
export async function saveMenu(menu: Menu): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // Collect incoming ids up front so we know what to archive.
    const incomingCategoryIds = new Set(menu.categories.map((c) => c.id));
    const incomingItemIds = new Set<string>();
    for (const c of menu.categories) {
      for (const i of c.items) incomingItemIds.add(i.id);
    }
    const incomingSpecialIds = new Set(menu.specials.map((s) => s.id));

    // Categories & items
    for (let ci = 0; ci < menu.categories.length; ci++) {
      const c = menu.categories[ci];
      await tx.menuCategory.upsert({
        where: { id: c.id },
        create: {
          id: c.id,
          name: c.name,
          description: c.description ?? null,
          note: c.note ?? null,
          position: ci,
        },
        update: {
          name: c.name,
          description: c.description ?? null,
          note: c.note ?? null,
          position: ci,
          archived: false,
        },
      });

      for (let ii = 0; ii < c.items.length; ii++) {
        const it = c.items[ii];
        await tx.menuItem.upsert({
          where: { id: it.id },
          create: {
            id: it.id,
            categoryId: c.id,
            name: it.name,
            description: it.description,
            priceCents: dollarsToCents(it.price),
            available: it.available,
            position: ii,
          },
          update: {
            categoryId: c.id,
            name: it.name,
            description: it.description,
            priceCents: dollarsToCents(it.price),
            available: it.available,
            position: ii,
            archived: false,
          },
        });

        // Tags: reconcile to the incoming list.
        const currentTagLinks = await tx.menuItemTag.findMany({
          where: { itemId: it.id },
          include: { tag: true },
        });
        const currentSlugs = new Set(
          currentTagLinks.map((l) => l.tag.slug),
        );
        const wantSlugs = new Set(it.tags ?? []);

        for (const slug of wantSlugs) {
          if (currentSlugs.has(slug)) continue;
          const tag = await tx.tag.upsert({
            where: { slug },
            create: { slug, label: slug },
            update: {},
          });
          await tx.menuItemTag.upsert({
            where: {
              itemId_tagId: { itemId: it.id, tagId: tag.id },
            },
            create: { itemId: it.id, tagId: tag.id },
            update: {},
          });
        }
        for (const link of currentTagLinks) {
          if (!wantSlugs.has(link.tag.slug)) {
            await tx.menuItemTag.delete({
              where: {
                itemId_tagId: { itemId: link.itemId, tagId: link.tagId },
              },
            });
          }
        }
      }

      // Archive items that disappeared from this category.
      await tx.menuItem.updateMany({
        where: {
          categoryId: c.id,
          id: { notIn: c.items.map((i) => i.id) },
          archived: false,
        },
        data: { archived: true },
      });
    }

    // Archive categories that disappeared entirely.
    await tx.menuCategory.updateMany({
      where: {
        id: { notIn: Array.from(incomingCategoryIds) },
        archived: false,
      },
      data: { archived: true },
    });

    // Archive items whose entire category went away, or that no longer
    // appear in any incoming category.
    await tx.menuItem.updateMany({
      where: { id: { notIn: Array.from(incomingItemIds) }, archived: false },
      data: { archived: true },
    });

    // Specials
    for (let si = 0; si < menu.specials.length; si++) {
      const s = menu.specials[si];
      await tx.special.upsert({
        where: { id: s.id },
        create: {
          id: s.id,
          name: s.name,
          description: s.description,
          priceCents: dollarsToCents(s.price),
          available: s.available,
          position: si,
        },
        update: {
          name: s.name,
          description: s.description,
          priceCents: dollarsToCents(s.price),
          available: s.available,
          position: si,
          archived: false,
        },
      });
    }
    await tx.special.updateMany({
      where: {
        id: { notIn: Array.from(incomingSpecialIds) },
        archived: false,
      },
      data: { archived: true },
    });
  });
}

// ---------------------------------------------------------------------------
// Narrow operations used by the order endpoint + future admin actions.
// ---------------------------------------------------------------------------

/**
 * Look up a single item or special for server-side repricing. Returns
 * the row shape the order handler needs (name, price in dollars,
 * availability) or null if not found / archived.
 */
export async function findOrderableById(id: string): Promise<{
  id: string;
  name: string;
  price: number | null;
  available: boolean;
} | null> {
  const [item, special] = await Promise.all([
    prisma.menuItem.findFirst({
      where: { id, archived: false },
      select: { id: true, name: true, priceCents: true, available: true },
    }),
    prisma.special.findFirst({
      where: { id, archived: false },
      select: { id: true, name: true, priceCents: true, available: true },
    }),
  ]);
  const row = item ?? special;
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    price: centsToDollars(row.priceCents),
    available: row.available,
  };
}

/**
 * Flip a single item's sold-out flag without rewriting the whole menu.
 * Useful for future "sold out" quick-toggles in the admin UI.
 */
export async function setItemAvailability(
  id: string,
  available: boolean,
): Promise<void> {
  await prisma.menuItem.update({
    where: { id },
    data: { available },
  });
}
