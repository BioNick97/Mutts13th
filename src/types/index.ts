// --- Content model -------------------------------------------------------

export type WeekdayHours = {
  day:
    | "Sunday"
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday";
  closed: boolean;
  /** "HH:mm" in 24h. Null when closed. */
  open: string | null;
  /** "HH:mm" in 24h. Null when closed. */
  close: string | null;
};

export type SiteConfig = {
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
    weekly: WeekdayHours[];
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

// --- Menu ---------------------------------------------------------------

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  tags?: string[];
};

export type MenuCategory = {
  id: string;
  name: string;
  description?: string;
  items: MenuItem[];
};

export type Menu = {
  specials: MenuItem[];
  categories: MenuCategory[];
};

// --- Orders -------------------------------------------------------------

export type CartLine = {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
};

export type Order = {
  id: string;
  createdAt: string; // ISO
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  pickupTime: string; // "ASAP" | "HH:mm"
  lines: CartLine[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  status: "new" | "in_progress" | "ready" | "picked_up" | "canceled";
};

export type OrdersFile = {
  orders: Order[];
};
