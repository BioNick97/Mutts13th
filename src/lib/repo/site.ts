/**
 * Site / business-settings repository.
 *
 * Server-only. Reads Business + its 1:1 companions (About, Contact,
 * Location, Homepage, Seo) plus the BusinessHours rows and returns a
 * `SiteConfig` in the exact shape the UI expects. All writes happen in a
 * single transaction so an admin save is atomic.
 *
 * The "one business row" invariant is enforced by BUSINESS_ID — we
 * always target the same singleton.
 */
import type { Prisma } from "@prisma/client";
import { Weekday } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { SiteConfig, WeekdayHours } from "@/types";

export const BUSINESS_ID = 1;

const WEEKDAY_TO_ENUM: Record<WeekdayHours["day"], Weekday> = {
  Sunday: Weekday.SUNDAY,
  Monday: Weekday.MONDAY,
  Tuesday: Weekday.TUESDAY,
  Wednesday: Weekday.WEDNESDAY,
  Thursday: Weekday.THURSDAY,
  Friday: Weekday.FRIDAY,
  Saturday: Weekday.SATURDAY,
};

const ENUM_TO_WEEKDAY: Record<Weekday, WeekdayHours["day"]> = {
  SUNDAY: "Sunday",
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
};

/** Days in the canonical order the UI renders. */
const DAYS_ORDER: WeekdayHours["day"][] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/**
 * Load the site singleton.
 *
 * Returns a `SiteConfig` shaped for the UI. Creates nothing — if the DB
 * has never been seeded this will throw, which is the right failure mode
 * (the operator needs to run `npm run db:seed`).
 */
export async function getSite(): Promise<SiteConfig> {
  const biz = await prisma.business.findUnique({
    where: { id: BUSINESS_ID },
    include: {
      hours: true,
      about: true,
      contact: true,
      location: true,
      homepage: { include: { featureBlurbs: { orderBy: { position: "asc" } } } },
      seo: true,
    },
  });

  if (!biz) {
    throw new Error(
      "Business row not found. Run `npm run db:seed` to initialize.",
    );
  }

  // Hours: fill in missing days defensively so the UI can always map
  // over 7 items even if a row was deleted.
  const hoursByDay = new Map<WeekdayHours["day"], (typeof biz.hours)[number]>();
  for (const h of biz.hours) hoursByDay.set(ENUM_TO_WEEKDAY[h.day], h);

  const weekly: WeekdayHours[] = DAYS_ORDER.map((day) => {
    const row = hoursByDay.get(day);
    if (!row) {
      return { day, closed: true, open: null, close: null };
    }
    return {
      day,
      closed: row.closed,
      open: row.closed ? null : row.openTime,
      close: row.closed ? null : row.closeTime,
    };
  });

  return {
    business: {
      name: biz.name,
      shortName: biz.shortName,
      tagline: biz.tagline,
      emoji: biz.emoji,
    },
    contact: {
      phone: biz.contact?.phone ?? "",
      phoneHref: biz.contact?.phoneHref ?? "",
      email: biz.contact?.email ?? "",
      instagram: biz.contact?.instagram ?? undefined,
      facebook: biz.contact?.facebook ?? undefined,
    },
    location: {
      line1: biz.location?.line1 ?? "",
      line2: biz.location?.line2 ?? "",
      neighborhood: biz.location?.neighborhood ?? undefined,
      mapsUrl: biz.location?.mapsUrl ?? "",
      mapsEmbedUrl: biz.location?.mapsEmbedUrl ?? "",
    },
    hours: {
      timezone: biz.timezone,
      note: biz.hoursNote ?? undefined,
      weekly,
    },
    about: {
      heading: biz.about?.heading ?? "",
      body: biz.about?.body ?? "",
      awards: biz.about?.awards ?? [],
    },
    homepage: {
      heroKicker: biz.homepage?.heroKicker ?? "",
      heroTitle: biz.homepage?.heroTitle ?? "",
      heroSubtitle: biz.homepage?.heroSubtitle ?? "",
      ctaPrimaryLabel: biz.homepage?.ctaPrimaryLabel ?? "",
      ctaSecondaryLabel: biz.homepage?.ctaSecondaryLabel ?? "",
      stripItems: biz.homepage?.stripItems ?? [],
      featureHeading: biz.homepage?.featureHeading ?? "",
      featureBlurbs: (biz.homepage?.featureBlurbs ?? []).map((b) => ({
        title: b.title,
        body: b.body,
      })),
      communityHeading: biz.homepage?.communityHeading ?? "",
      communityBody: biz.homepage?.communityBody ?? "",
    },
    seo: {
      description: biz.seo?.description ?? "",
      keywords: biz.seo?.keywords ?? [],
    },
  };
}

/**
 * Persist a complete SiteConfig.
 *
 * Runs as one transaction so partial failures don't leave the admin
 * looking at half-saved content. Upserts each sub-table rather than
 * deleting + recreating so related rows keep stable ids.
 */
export async function saveSite(site: SiteConfig): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.business.upsert({
      where: { id: BUSINESS_ID },
      create: {
        id: BUSINESS_ID,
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

    // Hours — one row per day.
    for (const h of site.hours.weekly) {
      const day = WEEKDAY_TO_ENUM[h.day];
      if (!day) continue;
      await tx.businessHours.upsert({
        where: { businessId_day: { businessId: BUSINESS_ID, day } },
        create: {
          businessId: BUSINESS_ID,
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

    await tx.about.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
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

    await tx.contact.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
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

    await tx.location.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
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

    const hp = await tx.homepage.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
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

    // Feature blurbs: replace in-place by position. Delete any extra
    // positions so shrinking the list actually shrinks the DB.
    for (let i = 0; i < site.homepage.featureBlurbs.length; i++) {
      const b = site.homepage.featureBlurbs[i];
      await tx.featureBlurb.upsert({
        where: { homepageId_position: { homepageId: hp.id, position: i } },
        create: {
          homepageId: hp.id,
          position: i,
          title: b.title,
          body: b.body,
        },
        update: { title: b.title, body: b.body },
      });
    }
    await tx.featureBlurb.deleteMany({
      where: {
        homepageId: hp.id,
        position: { gte: site.homepage.featureBlurbs.length },
      },
    });

    await tx.seoSettings.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
        description: site.seo.description,
        keywords: site.seo.keywords,
      },
      update: {
        description: site.seo.description,
        keywords: site.seo.keywords,
      },
    });
  });
}

// ---------------------------------------------------------------------------
// Narrow, purpose-built updates for admin forms. Prefer these over a full
// `saveSite` round-trip when the form only edits one section.
// ---------------------------------------------------------------------------

export async function updateHours(
  weekly: WeekdayHours[],
  note?: string | null,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.business.update({
      where: { id: BUSINESS_ID },
      data: { hoursNote: note ?? null },
    });
    for (const h of weekly) {
      const day = WEEKDAY_TO_ENUM[h.day];
      if (!day) continue;
      await tx.businessHours.upsert({
        where: { businessId_day: { businessId: BUSINESS_ID, day } },
        create: {
          businessId: BUSINESS_ID,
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
  });
}

export async function updateAbout(
  heading: string,
  body: string,
  awards: string[],
): Promise<void> {
  await prisma.about.upsert({
    where: { businessId: BUSINESS_ID },
    create: { businessId: BUSINESS_ID, heading, body, awards },
    update: { heading, body, awards },
  });
}

export async function updateContactAndLocation(input: {
  contact: SiteConfig["contact"];
  location: SiteConfig["location"];
}): Promise<void> {
  await prisma.$transaction([
    prisma.contact.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
        phone: input.contact.phone,
        phoneHref: input.contact.phoneHref,
        email: input.contact.email,
        instagram: input.contact.instagram ?? null,
        facebook: input.contact.facebook ?? null,
      },
      update: {
        phone: input.contact.phone,
        phoneHref: input.contact.phoneHref,
        email: input.contact.email,
        instagram: input.contact.instagram ?? null,
        facebook: input.contact.facebook ?? null,
      },
    }),
    prisma.location.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
        line1: input.location.line1,
        line2: input.location.line2,
        neighborhood: input.location.neighborhood ?? null,
        mapsUrl: input.location.mapsUrl,
        mapsEmbedUrl: input.location.mapsEmbedUrl,
      },
      update: {
        line1: input.location.line1,
        line2: input.location.line2,
        neighborhood: input.location.neighborhood ?? null,
        mapsUrl: input.location.mapsUrl,
        mapsEmbedUrl: input.location.mapsEmbedUrl,
      },
    }),
  ]);
}

export async function updateHomepage(
  hp: SiteConfig["homepage"],
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const row = await tx.homepage.upsert({
      where: { businessId: BUSINESS_ID },
      create: {
        businessId: BUSINESS_ID,
        heroKicker: hp.heroKicker,
        heroTitle: hp.heroTitle,
        heroSubtitle: hp.heroSubtitle,
        ctaPrimaryLabel: hp.ctaPrimaryLabel,
        ctaSecondaryLabel: hp.ctaSecondaryLabel,
        stripItems: hp.stripItems,
        featureHeading: hp.featureHeading,
        communityHeading: hp.communityHeading,
        communityBody: hp.communityBody,
      },
      update: {
        heroKicker: hp.heroKicker,
        heroTitle: hp.heroTitle,
        heroSubtitle: hp.heroSubtitle,
        ctaPrimaryLabel: hp.ctaPrimaryLabel,
        ctaSecondaryLabel: hp.ctaSecondaryLabel,
        stripItems: hp.stripItems,
        featureHeading: hp.featureHeading,
        communityHeading: hp.communityHeading,
        communityBody: hp.communityBody,
      },
    });
    for (let i = 0; i < hp.featureBlurbs.length; i++) {
      const b = hp.featureBlurbs[i];
      await tx.featureBlurb.upsert({
        where: { homepageId_position: { homepageId: row.id, position: i } },
        create: {
          homepageId: row.id,
          position: i,
          title: b.title,
          body: b.body,
        },
        update: { title: b.title, body: b.body },
      });
    }
    await tx.featureBlurb.deleteMany({
      where: {
        homepageId: row.id,
        position: { gte: hp.featureBlurbs.length },
      },
    });
  });
}

// Expose a helper for callers that need raw Prisma types.
export type BusinessWithRelations = Prisma.BusinessGetPayload<{
  include: {
    hours: true;
    about: true;
    contact: true;
    location: true;
    homepage: { include: { featureBlurbs: true } };
    seo: true;
  };
}>;
