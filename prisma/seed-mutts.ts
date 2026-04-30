/**
 * Seed the database with REAL content for Mutt's on 13th.
 *
 * Scraped and hand-curated from https://mutts13th.com on 2026-04-24.
 *
 * Use this instead of `npm run db:seed` when demoing to the shop owner —
 * the site will show their own menu, their own hours, their own story
 * so the conversation is about "does this look right?" and not "imagine
 * this with your menu."
 *
 * Run with:
 *   npm run seed:mutts       (or: tsx prisma/seed-mutts.ts)
 *
 * IMPORTANT — prices on mutts13th.com are not published. The prices
 * below are reasonable estimates for a St. Cloud burger joint, NOT
 * actual Mutt's prices. Every item is flagged `NEEDS CONFIRMATION`
 * in its description comment. Confirm with the owner before launch.
 *
 * Safe to re-run — clears and rebuilds menu/categories/specials, upserts
 * the rest. Won't touch Orders or AdminUser rows.
 */
import { PrismaClient, Weekday } from "@prisma/client";

const prisma = new PrismaClient();

const BUSINESS_ID = 1;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toCents(dollars: number | null): number | null {
  if (dollars == null) return null;
  return Math.round(dollars * 100);
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------------------------------------
// Business identity
// ---------------------------------------------------------------------------

const BUSINESS = {
  name: "Mutt's on 13th",
  shortName: "Mutts",
  tagline: "Love, Peace, Burger Grease",
  emoji: "🍔",
  timezone: "America/New_York",
  hoursNote: null as string | null,
};

const HOURS: Array<{
  day: Weekday;
  closed: boolean;
  open: string | null;
  close: string | null;
}> = [
  { day: Weekday.SUNDAY, closed: true, open: null, close: null },
  { day: Weekday.MONDAY, closed: true, open: null, close: null },
  { day: Weekday.TUESDAY, closed: false, open: "10:00", close: "20:00" },
  { day: Weekday.WEDNESDAY, closed: false, open: "10:00", close: "20:00" },
  { day: Weekday.THURSDAY, closed: false, open: "10:00", close: "20:00" },
  { day: Weekday.FRIDAY, closed: false, open: "10:00", close: "20:00" },
  { day: Weekday.SATURDAY, closed: false, open: "10:00", close: "16:00" },
];

const ABOUT = {
  heading: "Our Story",
  // Lightly tightened from the current site's About page — same voice,
  // trimmed for a web read. Owner can edit verbatim in /admin/about.
  body: [
    "Owner Michael Palmer started serving Saint Cloud when he was fourteen at his father's sub shop right here in town. Eventually Mike got the itch to make something of his own — and we're all pretty thankful he did.",
    "",
    "He started with a hotdog cart and slowly turned a run-down old Texaco gas station into what's now a hometown staple. Mutt's opened its doors in January 2010 and took home Best Burger & Hotdog in Osceola County that same year. We've won Best Burger every year since — fourteen years running.",
    "",
    "The menu is à la carte so you can build your meal the way you want. Thick 6oz patties, fresh-cut fries fried in beef tallow, thick milkshakes, a rotating lineup of novelty sodas, and something sweet to finish it off (or start it, we won't tell).",
    "",
    "Small town, big taste. Love, Peace & Burger Grease.",
  ].join("\n"),
  awards: [
    "Best Burger in Osceola County — 14 years running",
    "Best Hotdog in Osceola County — opening year 2010",
  ],
};

const CONTACT = {
  phone: "(407) 891-1595",
  phoneHref: "tel:+14078911595",
  email: "Contact@mutts13th.com",
  instagram: "https://www.instagram.com/muttson13th/",
  facebook: "https://www.facebook.com/MuttsOn13th/",
};

const LOCATION = {
  line1: "1517 13th Street",
  line2: "Saint Cloud, FL 34769",
  neighborhood: "Saint Cloud",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("1517 13th Street, Saint Cloud, FL 34769"),
  mapsEmbedUrl:
    "https://www.google.com/maps?q=" +
    encodeURIComponent("1517 13th Street, Saint Cloud, FL 34769") +
    "&output=embed",
};

const HOMEPAGE = {
  heroKicker: "Saint Cloud's hometown burger joint",
  heroTitle: "Love, Peace, Burger Grease",
  heroSubtitle:
    "Fresh-smashed 6oz Angus patties, fresh-cut fries in beef tallow, and thick milkshakes. 14 years running Best Burger in Osceola County.",
  ctaPrimaryLabel: "Order Pickup",
  ctaSecondaryLabel: "See the Menu",
  stripItems: [
    "Never-frozen Angus",
    "Fries in beef tallow",
    "14 years Best Burger — Osceola County",
    "Thick milkshakes",
    "Family-run since 2010",
  ],
  featureHeading: "Why folks keep coming back",
  featureBlurbs: [
    {
      title: "Fresh, never frozen",
      body: "Thick 6oz Angus patties, smashed to order. Fries cut in-house every morning and fried in beef tallow the way burger joints used to.",
    },
    {
      title: "14 years of Best Burger",
      body: "Osceola County has voted us Best Burger every year since we opened in 2010. We took home Best Hotdog that first year too.",
    },
    {
      title: "Build it your way",
      body: "À la carte menu — stack the patties, pile on the toppings, grab a novelty soda and a thick shake. Make it a meal that's actually yours.",
    },
  ],
  communityHeading: "Hometown since day one",
  communityBody:
    "Mike started with a hotdog cart and turned an old Texaco station into our shop. Small town, big flavor, and the same crew that's made Mutt's feel like family since 2010.",
};

const SEO = {
  description:
    "Mutt's on 13th — 14-year Best Burger winner in Osceola County. Hand-smashed Angus burgers, fresh-cut beef-tallow fries, and thick shakes in Saint Cloud, FL.",
  keywords: [
    "burgers",
    "Saint Cloud FL",
    "Osceola County",
    "hot dogs",
    "milkshakes",
    "Mutts on 13th",
    "best burger",
    "pickup order",
  ],
};

// ---------------------------------------------------------------------------
// Menu — categories and items, lifted from mutts13th.com/menu
// Prices marked NEEDS CONFIRMATION are Nick's estimates.
// ---------------------------------------------------------------------------

type SeedItem = {
  name: string;
  description: string;
  price: number | null; // dollars — null = no price set, $0 = free
  tags?: string[];
  /** If true, the admin should review/confirm this price before launch. */
  priceEstimated?: boolean;
};

type SeedCategory = {
  name: string;
  description?: string;
  items: SeedItem[];
};

const CATEGORIES: SeedCategory[] = [
  {
    name: "Burgers",
    description:
      "Thick 6oz never-frozen Angus patties, hand-smashed on the flat-top. Served on a toasted bun.",
    items: [
      {
        name: "Hamburger",
        description: "Pickles, lettuce, onion, tomato & mayo.",
        price: 7.0,
        priceEstimated: true,
      },
      {
        name: "Cheeseburger",
        description:
          "White American cheese, pickles, lettuce, onion, tomato & mayo.",
        price: 8.0,
        priceEstimated: true,
        tags: ["must-have"],
      },
      {
        name: "Bacon Cheddar",
        description:
          "Cheddar cheese, bacon, pickles, lettuce, onion, tomato & mayo.",
        price: 10.5,
        priceEstimated: true,
      },
      {
        name: "Mushroom Swiss",
        description:
          "Swiss cheese, sautéed mushrooms, pickles, lettuce, onion, tomato & mayo.",
        price: 10.0,
        priceEstimated: true,
      },
      {
        name: "Patty Melt",
        description: "Swiss cheese and sautéed onions on grilled rye.",
        price: 10.5,
        priceEstimated: true,
      },
      {
        name: "Western",
        description:
          "Cheddar, bacon, BBQ sauce, topped with onion rings, pickles, lettuce, onion, tomato & mayo.",
        price: 11.5,
        priceEstimated: true,
      },
      {
        name: "Bacon Egg N Cheese (BEC)",
        description:
          "White American cheese, bacon, fried egg, pickles, lettuce, onion, tomato & mayo.",
        price: 11.0,
        priceEstimated: true,
      },
    ],
  },
  {
    name: "Sandwiches & More",
    description: "Everything that isn't a burger but hits just as hard.",
    items: [
      {
        name: "Deep Fried Hot-Dog",
        description:
          "With onions (raw or fried) and relish. Or ask us to split & grill it instead.",
        price: 6.0,
        priceEstimated: true,
        tags: ["must-have"],
      },
      {
        name: "Pork Tenderloin",
        description:
          "House-breaded and fried, with pickles, lettuce, onion, tomato & mayo.",
        price: 10.0,
        priceEstimated: true,
        tags: ["must-have"],
      },
      {
        name: "BBQ Pulled Pork",
        description:
          "House-made pulled pork tossed in BBQ sauce, topped with coleslaw and pickles.",
        price: 10.0,
        priceEstimated: true,
      },
      {
        name: "Chicken Tender Sandwich",
        description:
          "Fried breaded tenders with pickles, lettuce, onion, tomato & mayo.",
        price: 9.0,
        priceEstimated: true,
      },
      {
        name: "Buffalo Chicken Tender Sandwich",
        description:
          "Fried tenders tossed in buffalo, with pickles, lettuce, onion, tomato & mayo.",
        price: 10.0,
        priceEstimated: true,
        tags: ["spicy"],
      },
      {
        name: "Chicken Tenders — Small (2)",
        description:
          "Fried breaded tenders with BBQ, ranch, jalapeño ranch, or honey mustard. Try 'em buffalo style.",
        price: 7.0,
        priceEstimated: true,
      },
      {
        name: "Chicken Tenders — Large (3)",
        description:
          "Fried breaded tenders with BBQ, ranch, jalapeño ranch, or honey mustard. Try 'em buffalo style.",
        price: 10.0,
        priceEstimated: true,
      },
    ],
  },
  {
    name: "Sides",
    description: "Fresh-cut daily and fried in beef tallow.",
    items: [
      {
        name: "Fresh Cut Fries — Small",
        description: "Cut in-house every morning. Fried in beef tallow.",
        price: 4.0,
        priceEstimated: true,
      },
      {
        name: "Fresh Cut Fries — Large",
        description: "Cut in-house every morning. Fried in beef tallow.",
        price: 6.0,
        priceEstimated: true,
      },
      {
        name: "Cajun Fresh Cut Fries — Small",
        description: "Fresh-cut fries dusted with our cajun blend.",
        price: 4.5,
        priceEstimated: true,
      },
      {
        name: "Cajun Fresh Cut Fries — Large",
        description: "Fresh-cut fries dusted with our cajun blend.",
        price: 6.5,
        priceEstimated: true,
      },
      {
        name: "Onion Rings — Small",
        description: "With our homemade remoulade dipping sauce.",
        price: 5.0,
        priceEstimated: true,
      },
      {
        name: "Onion Rings — Large",
        description: "With our homemade remoulade dipping sauce.",
        price: 7.0,
        priceEstimated: true,
      },
      {
        name: "Tatertots — Small",
        description: "Classic, crispy.",
        price: 4.0,
        priceEstimated: true,
      },
      {
        name: "Tatertots — Large",
        description: "Classic, crispy.",
        price: 6.0,
        priceEstimated: true,
      },
      {
        name: "Sweet Potato Fries",
        description: "One size. Confirmed from the Specials board.",
        price: 5.75,
        priceEstimated: false, // Published on their site.
      },
      {
        name: "Fried Pickle Chips",
        description: "With ranch or jalapeño ranch on the side.",
        price: 6.0,
        priceEstimated: true,
      },
    ],
  },
  {
    name: "Drinks",
    description: "To wash it down.",
    items: [
      {
        name: "Fountain Soda — Small",
        description:
          "Pepsi, Pepsi Zero, Mountain Dew, Starry, Dr. Pepper, or Tropicana Lemonade. Free refills.",
        price: 2.5,
        priceEstimated: true,
      },
      {
        name: "Fountain Soda — Large",
        description:
          "Pepsi, Pepsi Zero, Mountain Dew, Starry, Dr. Pepper, or Tropicana Lemonade. Free refills.",
        price: 3.5,
        priceEstimated: true,
      },
      {
        name: "Sweet Tea — Small",
        description: "Free refills.",
        price: 2.5,
        priceEstimated: true,
      },
      {
        name: "Sweet Tea — Large",
        description: "Free refills.",
        price: 3.5,
        priceEstimated: true,
      },
      {
        name: "Unsweet Tea — Small",
        description: "Free refills.",
        price: 2.5,
        priceEstimated: true,
      },
      {
        name: "Unsweet Tea — Large",
        description: "Free refills.",
        price: 3.5,
        priceEstimated: true,
      },
      {
        name: "Novelty Bottled Soda",
        description: "Rotating old-school glass bottles. Ask what's in.",
        price: 3.5,
        priceEstimated: true,
      },
      {
        name: "Gatorade",
        description: "Rotating flavors.",
        price: 3.0,
        priceEstimated: true,
      },
      {
        name: "Bottled Water",
        description: "Nice and cold.",
        price: 2.0,
        priceEstimated: true,
      },
      {
        name: "Kids Juice Pouch",
        description: "For the little ones.",
        price: 1.5,
        priceEstimated: true,
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Specials — shown on the homepage + /menu. Lifted from the live site.
// ---------------------------------------------------------------------------

const SPECIALS: SeedItem[] = [
  {
    name: "Half Dozen Cookies",
    description: "Six house-baked cookies. Grab some on the way out.",
    price: 15.0,
    priceEstimated: false, // Posted on their homepage.
  },
  {
    name: "Milkshake",
    description:
      "Thick, real-dairy milkshake. Ask what flavors we've got today.",
    price: 7.0,
    priceEstimated: true,
    tags: ["must-have"],
  },
  {
    name: "Mutt's Sauce — Remoulade (Bottle)",
    description: "Our house remoulade, bottled to take home.",
    price: 9.0,
    priceEstimated: true,
  },
  {
    name: "Mutt's Sauce — Chipotle Ketchup (Bottle)",
    description: "Smokey, a little sweet, a little kick.",
    price: 9.0,
    priceEstimated: true,
  },
  {
    name: "Mutt's Sauce — Jalapeño Ranch (Bottle)",
    description: "Cool ranch with a jalapeño bite. Great on everything.",
    price: 9.0,
    priceEstimated: true,
    tags: ["spicy"],
  },
];

// ---------------------------------------------------------------------------
// Seed body
// ---------------------------------------------------------------------------

async function main() {
  console.log("Seeding Mutt's on 13th content...");

  // Business (singleton) ----------------------------------------------------
  await prisma.business.upsert({
    where: { id: BUSINESS_ID },
    create: {
      id: BUSINESS_ID,
      name: BUSINESS.name,
      shortName: BUSINESS.shortName,
      tagline: BUSINESS.tagline,
      emoji: BUSINESS.emoji,
      timezone: BUSINESS.timezone,
      hoursNote: BUSINESS.hoursNote,
    },
    update: {
      name: BUSINESS.name,
      shortName: BUSINESS.shortName,
      tagline: BUSINESS.tagline,
      emoji: BUSINESS.emoji,
      timezone: BUSINESS.timezone,
      hoursNote: BUSINESS.hoursNote,
    },
  });

  // Hours -------------------------------------------------------------------
  for (const h of HOURS) {
    await prisma.businessHours.upsert({
      where: { businessId_day: { businessId: BUSINESS_ID, day: h.day } },
      create: {
        businessId: BUSINESS_ID,
        day: h.day,
        closed: h.closed,
        openTime: h.open,
        closeTime: h.close,
      },
      update: {
        closed: h.closed,
        openTime: h.open,
        closeTime: h.close,
      },
    });
  }

  // About / Contact / Location / Homepage / SEO ----------------------------
  await prisma.about.upsert({
    where: { businessId: BUSINESS_ID },
    create: { businessId: BUSINESS_ID, ...ABOUT },
    update: ABOUT,
  });

  await prisma.contact.upsert({
    where: { businessId: BUSINESS_ID },
    create: { businessId: BUSINESS_ID, ...CONTACT },
    update: CONTACT,
  });

  await prisma.location.upsert({
    where: { businessId: BUSINESS_ID },
    create: { businessId: BUSINESS_ID, ...LOCATION },
    update: LOCATION,
  });

  const hp = await prisma.homepage.upsert({
    where: { businessId: BUSINESS_ID },
    create: {
      businessId: BUSINESS_ID,
      heroKicker: HOMEPAGE.heroKicker,
      heroTitle: HOMEPAGE.heroTitle,
      heroSubtitle: HOMEPAGE.heroSubtitle,
      ctaPrimaryLabel: HOMEPAGE.ctaPrimaryLabel,
      ctaSecondaryLabel: HOMEPAGE.ctaSecondaryLabel,
      stripItems: HOMEPAGE.stripItems,
      featureHeading: HOMEPAGE.featureHeading,
      communityHeading: HOMEPAGE.communityHeading,
      communityBody: HOMEPAGE.communityBody,
    },
    update: {
      heroKicker: HOMEPAGE.heroKicker,
      heroTitle: HOMEPAGE.heroTitle,
      heroSubtitle: HOMEPAGE.heroSubtitle,
      ctaPrimaryLabel: HOMEPAGE.ctaPrimaryLabel,
      ctaSecondaryLabel: HOMEPAGE.ctaSecondaryLabel,
      stripItems: HOMEPAGE.stripItems,
      featureHeading: HOMEPAGE.featureHeading,
      communityHeading: HOMEPAGE.communityHeading,
      communityBody: HOMEPAGE.communityBody,
    },
  });

  // Feature blurbs: clear and re-insert by position.
  await prisma.featureBlurb.deleteMany({ where: { homepageId: hp.id } });
  for (let i = 0; i < HOMEPAGE.featureBlurbs.length; i++) {
    const b = HOMEPAGE.featureBlurbs[i];
    await prisma.featureBlurb.create({
      data: {
        homepageId: hp.id,
        position: i,
        title: b.title,
        body: b.body,
      },
    });
  }

  await prisma.seoSettings.upsert({
    where: { businessId: BUSINESS_ID },
    create: { businessId: BUSINESS_ID, ...SEO },
    update: SEO,
  });

  // Menu — wipe and rebuild from scratch. Safe because this script is
  // only meant to be run pre-launch, before any real orders exist.
  console.log("Rebuilding menu...");
  await prisma.menuItemTag.deleteMany({});
  await prisma.itemModifier.deleteMany({});
  await prisma.categoryModifier.deleteMany({});
  await prisma.menuItem.deleteMany({});
  await prisma.menuCategory.deleteMany({});
  await prisma.special.deleteMany({});

  // Tags — create-or-reuse by slug so two items can share the same tag.
  async function ensureTag(label: string) {
    const slug = slugify(label);
    return prisma.tag.upsert({
      where: { slug },
      create: { slug, label },
      update: { label },
    });
  }

  for (let ci = 0; ci < CATEGORIES.length; ci++) {
    const cat = CATEGORIES[ci];
    const catId = slugify(cat.name);
    await prisma.menuCategory.create({
      data: {
        id: catId,
        name: cat.name,
        description: cat.description ?? null,
        position: ci,
      },
    });

    for (let ii = 0; ii < cat.items.length; ii++) {
      const item = cat.items[ii];
      const descPrefix = item.priceEstimated
        ? "[PRICE — owner to confirm] "
        : "";
      const itemId = `${catId}-${slugify(item.name)}`;
      await prisma.menuItem.create({
        data: {
          id: itemId,
          categoryId: catId,
          name: item.name,
          description: descPrefix + item.description,
          priceCents: toCents(item.price),
          available: true,
          position: ii,
        },
      });

      for (const tagName of item.tags ?? []) {
        const tag = await ensureTag(tagName);
        await prisma.menuItemTag.create({
          data: { itemId, tagId: tag.id },
        });
      }
    }
  }

  // Specials ----------------------------------------------------------------
  for (let si = 0; si < SPECIALS.length; si++) {
    const s = SPECIALS[si];
    const descPrefix = s.priceEstimated ? "[PRICE — owner to confirm] " : "";
    await prisma.special.create({
      data: {
        id: `special-${slugify(s.name)}`,
        name: s.name,
        description: descPrefix + s.description,
        priceCents: toCents(s.price),
        available: true,
        position: si,
      },
    });
  }

  console.log("Done.");
  console.log("");
  console.log("  Business:   ", BUSINESS.name);
  console.log("  Categories: ", CATEGORIES.length);
  console.log(
    "  Items:      ",
    CATEGORIES.reduce((acc, c) => acc + c.items.length, 0),
  );
  console.log("  Specials:   ", SPECIALS.length);
  console.log("");
  console.log(
    "Reminder: most prices are Nick's estimates and are marked in descriptions.",
  );
  console.log(
    "         Before the demo, review and update in /admin/menu OR here in this file.",
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
