/**
 * Seed the database from the demo JSON files in /data.
 *
 * Idempotent: safe to run repeatedly. Uses `upsert` wherever possible so
 * re-running against an existing database won't clobber hand edits to
 * fields the seed doesn't set (e.g. a sold-out toggle an admin flipped).
 *
 * Run with:
 *   npm run db:seed
 */
import "dotenv/config";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  PrismaClient,
  Weekday,
  OrderStatus as PrismaOrderStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// JSON shapes (loose — these files predate the schema).
// ---------------------------------------------------------------------------

type SiteJson = {
  business: {
    name: string;
    shortName: string;
    tagline: string;
    emoji: string;
  };
  contact: {
    phone: string;
    phoneHref: string;
    email: string;
    instagram?: string;
    facebook?: string;
  };
  location: {
    line1: string;
    line2: string;
    neighborhood?: string;
    mapsUrl: string;
    mapsEmbedUrl: string;
  };
  hours: {
    timezone: string;
    note?: string;
    weekly: Array<{
      day:
        | "Sunday"
        | "Monday"
        | "Tuesday"
        | "Wednesday"
        | "Thursday"
        | "Friday"
        | "Saturday";
      closed: boolean;
      open: string | null;
      close: string | null;
    }>;
  };
  about: {
    heading: string;
    body: string;
    awards?: string[];
  };
  homepage: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaPrimaryLabel: string;
    ctaSecondaryLabel: string;
    stripItems: string[];
    featureHeading: string;
    featureBlurbs: { title: string; body: string }[];
    communityHeading: string;
    communityBody: string;
  };
  seo: {
    description: string;
    keywords: string[];
  };
};

type MenuItemJson = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  available: boolean;
  tags?: string[];
};

type MenuJson = {
  specials: MenuItemJson[];
  categories: Array<{
    id: string;
    name: string;
    description?: string;
    items: MenuItemJson[];
    addons?: string[];
    stackNote?: string;
  }>;
};

type OrderJson = {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; email?: string };
  pickupTime: string;
  lines: Array<{
    itemId: string;
    name: string;
    price: number | null;
    quantity: number;
    notes?: string;
  }>;
  subtotal: number | null;
  tax: number | null;
  total: number | null;
  notes?: string;
  status: string;
};

type OrdersJson = { orders: OrderJson[] };

const DATA_DIR = path.join(process.cwd(), "data");

async function readJson<T>(file: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return null;
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const WEEKDAY_TO_ENUM: Record<string, Weekday> = {
  Sunday: Weekday.SUNDAY,
  Monday: Weekday.MONDAY,
  Tuesday: Weekday.TUESDAY,
  Wednesday: Weekday.WEDNESDAY,
  Thursday: Weekday.THURSDAY,
  Friday: Weekday.FRIDAY,
  Saturday: Weekday.SATURDAY,
};

/** Dollars (possibly null) -> integer cents (possibly null). */
function toCents(dollars: number | null | undefined): number | null {
  if (dollars == null) return null;
  return Math.round(dollars * 100);
}

/** Old order status values from legacy JSON -> new Prisma enum. */
function mapLegacyOrderStatus(raw: string): PrismaOrderStatus {
  switch (raw) {
    case "new":
    case "pending":
      return PrismaOrderStatus.PENDING;
    case "in_progress":
    case "preparing":
      return PrismaOrderStatus.PREPARING;
    case "accepted":
      return PrismaOrderStatus.ACCEPTED;
    case "ready":
      return PrismaOrderStatus.READY;
    case "picked_up":
    case "completed":
      return PrismaOrderStatus.COMPLETED;
    case "canceled":
    case "cancelled":
      return PrismaOrderStatus.CANCELLED;
    default:
      return PrismaOrderStatus.PENDING;
  }
}

// ---------------------------------------------------------------------------
// Seeders
// ---------------------------------------------------------------------------

async function seedSite(site: SiteJson) {
  // Singleton business row. Upsert by the well-known id=1.
  const business = await prisma.business.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      name: site.business.name,
      shortName: site.business.shortName,
      tagline: site.business.tagline,
      emoji: site.business.emoji,
      timezone: site.hours.timezone,
      hoursNote: site.hours.note ?? null,
    },
    update: {
      name: site.business.name,
      shortName: site.business.shortName,
      tagline: site.business.tagline,
      emoji: site.business.emoji,
      timezone: site.hours.timezone,
      hoursNote: site.hours.note ?? null,
    },
  });

  // Hours: one row per weekday, upsert on (businessId, day).
  for (const h of site.hours.weekly) {
    const day = WEEKDAY_TO_ENUM[h.day];
    if (!day) continue;
    await prisma.businessHours.upsert({
      where: { businessId_day: { businessId: business.id, day } },
      create: {
        businessId: business.id,
        day,
        closed: h.closed,
        openTime: h.closed ? null : h.open,
        closeTime: h.closed ? null : h.close,
      },
      update: {
        closed: h.closed,
        openTime: h.closed ? null : h.open,
        closeTime: h.closed ? null : h.close,
      },
    });
  }

  // About
  await prisma.about.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      heading: site.about.heading,
      body: site.about.body,
      awards: site.about.awards ?? [],
    },
    update: {
      heading: site.about.heading,
      body: site.about.body,
      awards: site.about.awards ?? [],
    },
  });

  // Contact
  await prisma.contact.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      phone: site.contact.phone,
      phoneHref: site.contact.phoneHref,
      email: site.contact.email,
      instagram: site.contact.instagram ?? null,
      facebook: site.contact.facebook ?? null,
    },
    update: {
      phone: site.contact.phone,
      phoneHref: site.contact.phoneHref,
      email: site.contact.email,
      instagram: site.contact.instagram ?? null,
      facebook: site.contact.facebook ?? null,
    },
  });

  // Location
  await prisma.location.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      line1: site.location.line1,
      line2: site.location.line2,
      neighborhood: site.location.neighborhood ?? null,
      mapsUrl: site.location.mapsUrl,
      mapsEmbedUrl: site.location.mapsEmbedUrl,
    },
    update: {
      line1: site.location.line1,
      line2: site.location.line2,
      neighborhood: site.location.neighborhood ?? null,
      mapsUrl: site.location.mapsUrl,
      mapsEmbedUrl: site.location.mapsEmbedUrl,
    },
  });

  // Homepage + feature blurbs
  const homepage = await prisma.homepage.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      heroKicker: site.homepage.heroKicker,
      heroTitle: site.homepage.heroTitle,
      heroSubtitle: site.homepage.heroSubtitle,
      ctaPrimaryLabel: site.homepage.ctaPrimaryLabel,
      ctaSecondaryLabel: site.homepage.ctaSecondaryLabel,
      stripItems: site.homepage.stripItems,
      featureHeading: site.homepage.featureHeading,
      communityHeading: site.homepage.communityHeading,
      communityBody: site.homepage.communityBody,
    },
    update: {
      heroKicker: site.homepage.heroKicker,
      heroTitle: site.homepage.heroTitle,
      heroSubtitle: site.homepage.heroSubtitle,
      ctaPrimaryLabel: site.homepage.ctaPrimaryLabel,
      ctaSecondaryLabel: site.homepage.ctaSecondaryLabel,
      stripItems: site.homepage.stripItems,
      featureHeading: site.homepage.featureHeading,
      communityHeading: site.homepage.communityHeading,
      communityBody: site.homepage.communityBody,
    },
  });

  // Feature blurbs — positional. Upsert by (homepageId, position).
  for (let i = 0; i < site.homepage.featureBlurbs.length; i++) {
    const b = site.homepage.featureBlurbs[i];
    await prisma.featureBlurb.upsert({
      where: {
        homepageId_position: { homepageId: homepage.id, position: i },
      },
      create: {
        homepageId: homepage.id,
        position: i,
        title: b.title,
        body: b.body,
      },
      update: {
        title: b.title,
        body: b.body,
      },
    });
  }

  // SEO
  await prisma.seoSettings.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      description: site.seo.description,
      keywords: site.seo.keywords,
    },
    update: {
      description: site.seo.description,
      keywords: site.seo.keywords,
    },
  });
}

async function seedMenu(menu: MenuJson) {
  // Categories (+ items + category-level modifiers).
  for (let ci = 0; ci < menu.categories.length; ci++) {
    const cat = menu.categories[ci];

    await prisma.menuCategory.upsert({
      where: { id: cat.id },
      create: {
        id: cat.id,
        name: cat.name,
        description: cat.description ?? null,
        note: cat.stackNote ?? null,
        position: ci,
      },
      update: {
        name: cat.name,
        description: cat.description ?? null,
        note: cat.stackNote ?? null,
        position: ci,
        archived: false,
      },
    });

    // Items
    for (let ii = 0; ii < cat.items.length; ii++) {
      const item = cat.items[ii];
      await prisma.menuItem.upsert({
        where: { id: item.id },
        create: {
          id: item.id,
          categoryId: cat.id,
          name: item.name,
          description: item.description,
          priceCents: toCents(item.price),
          available: item.available,
          position: ii,
        },
        update: {
          categoryId: cat.id,
          name: item.name,
          description: item.description,
          // Only overwrite price and availability when seed file is
          // truly the source of truth. For re-runs against an edited
          // DB we still overwrite (this is a seed, not a migration).
          priceCents: toCents(item.price),
          available: item.available,
          position: ii,
          archived: false,
        },
      });

      // Tags (create-if-missing, then link)
      for (const slug of item.tags ?? []) {
        const tag = await prisma.tag.upsert({
          where: { slug },
          create: { slug, label: slug },
          update: {},
        });
        await prisma.menuItemTag.upsert({
          where: { itemId_tagId: { itemId: item.id, tagId: tag.id } },
          create: { itemId: item.id, tagId: tag.id },
          update: {},
        });
      }
    }

    // Category modifiers / addons
    for (let ai = 0; ai < (cat.addons ?? []).length; ai++) {
      const name = cat.addons![ai];
      await prisma.categoryModifier.upsert({
        where: { categoryId_name: { categoryId: cat.id, name } },
        create: {
          categoryId: cat.id,
          name,
          priceCents: null,
          position: ai,
        },
        update: { position: ai },
      });
    }
  }

  // Specials
  for (let si = 0; si < menu.specials.length; si++) {
    const s = menu.specials[si];
    await prisma.special.upsert({
      where: { id: s.id },
      create: {
        id: s.id,
        name: s.name,
        description: s.description,
        priceCents: toCents(s.price),
        available: s.available,
        position: si,
      },
      update: {
        name: s.name,
        description: s.description,
        priceCents: toCents(s.price),
        available: s.available,
        position: si,
        archived: false,
      },
    });
  }
}

async function seedOrders(orders: OrdersJson) {
  for (const o of orders.orders) {
    const subtotalCents = toCents(o.subtotal ?? 0) ?? 0;
    const taxCents = toCents(o.tax);
    const totalCents = toCents(o.total);

    const existing = await prisma.order.findUnique({ where: { id: o.id } });
    if (existing) continue;

    await prisma.order.create({
      data: {
        id: o.id,
        status: mapLegacyOrderStatus(o.status),
        customerName: o.customer.name,
        customerPhone: o.customer.phone,
        customerEmail: o.customer.email ?? null,
        pickupTime: o.pickupTime,
        notes: o.notes ?? null,
        subtotalCents,
        taxCents,
        totalCents,
        createdAt: new Date(o.createdAt),
        lines: {
          create: o.lines.map((l, idx) => ({
            itemId: l.itemId,
            name: l.name,
            priceCents: toCents(l.price),
            quantity: l.quantity,
            notes: l.notes ?? null,
            position: idx,
          })),
        },
      },
    });
  }
}

async function seedAdmin() {
  // A single owner row so AuditLog has someone to point at. Password is
  // unset here — the single-password auth in src/lib/auth.ts doesn't use
  // it yet. When per-user login lands, drop a hash in `passwordHash`.
  await prisma.adminUser.upsert({
    where: { email: "owner@mutts13th.local" },
    create: {
      email: "owner@mutts13th.local",
      displayName: "Shop Owner",
      role: "OWNER",
    },
    update: {},
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const site = await readJson<SiteJson>("site.json");
  const menu = await readJson<MenuJson>("menu.json");
  const orders = (await readJson<OrdersJson>("orders.json")) ?? { orders: [] };

  if (!site) throw new Error("data/site.json not found — cannot seed.");
  if (!menu) throw new Error("data/menu.json not found — cannot seed.");

  console.log("→ seeding site/business content");
  await seedSite(site);

  console.log("→ seeding menu");
  await seedMenu(menu);

  console.log("→ seeding legacy orders");
  await seedOrders(orders);

  console.log("→ seeding admin user");
  await seedAdmin();

  console.log("✓ seed complete");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

