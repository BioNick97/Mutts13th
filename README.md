# Mutt's on 13th — Website

A modern revamp of the Mutt's on 13th site (Saint Cloud, FL). Built to feel
like a real small-town burger joint — hand-smashed, a little rough around the
edges, but trustworthy enough to order from.

This repo contains the full production-style codebase: customer pages, pickup
order flow, and an owner admin dashboard for editing everything without
touching code.

---

## Stack

- **Next.js 14** (App Router, React Server Components)
- **TypeScript** (strict)
- **Tailwind CSS** with a custom diner palette (mustard / ketchup / char / cream)
- **Zustand** for the cart (persisted to `localStorage`)
- **File-backed "CMS"** — owner-editable content lives in `data/*.json`, which
  makes backups, version control, and migrations trivial
- **Next middleware** for admin route protection
- Zero external services required to run locally or in production

### Why this stack?

A family shop doesn't need Sanity + Stripe + Auth0 + Postgres to sell burgers.
Next.js + a JSON file is enough to power the whole site — fast on a $5 VPS,
trivial to deploy on Vercel, and the data layer is just `fs.readFile`. If the
shop grows out of it later, every piece is replaceable in isolation.

---

## Run it

```bash
cp .env.example .env
# edit ADMIN_PASSWORD and ADMIN_SESSION_SECRET

npm install
npm run dev       # http://localhost:3000
npm run build && npm start   # production
```

Visit:

- `/` — homepage
- `/menu` — full menu
- `/order` — pickup cart + checkout
- `/location` — hours, map, phone, directions
- `/about` — the story
- `/admin` — owner dashboard (redirects to `/admin/login`)

---

## Site structure

```
/                      Homepage — hero, specials, featured menu, community, CTA
/menu                  Full menu with anchor nav per category
/order                 Pickup order builder (cart + checkout form)
/order/confirmation    Post-checkout ticket with pickup instructions
/location              Address, hours, map, contact buttons
/about                 Owner bio / story / awards

/admin                 Dashboard (shop status, recent orders, quick links)
/admin/hours           Weekly hours editor + posted note
/admin/menu            Categories, items, prices, sold-out toggle, specials
/admin/about           About page copy + awards
/admin/homepage        Hero copy, features, ticker strip, community block
/admin/contact         Phone, email, socials, address (auto-updates maps links)
/admin/orders          Pickup queue with status updates

/api/orders            POST — place an order (server re-prices)
/api/menu              GET / PUT (auth) — menu JSON
/api/site              GET / PUT (auth) — site JSON
/api/auth              POST — log in (form); DELETE — log out
/api/auth/logout       POST — log out (simple form target)
```

---

## Data model

Two JSON files hold everything owner-editable:

### `data/site.json`

```ts
{
  business: { name, shortName, tagline, emoji },
  contact:  { phone, phoneHref, email, instagram?, facebook? },
  location: { line1, line2, neighborhood?, mapsUrl, mapsEmbedUrl },
  hours:    {
    timezone: "America/New_York",
    note?: "Closed July 4th",
    weekly: [{ day, closed, open: "HH:mm" | null, close: "HH:mm" | null }, ...7]
  },
  about:    { heading, body, awards?: string[] },
  homepage: { heroKicker, heroTitle, heroSubtitle, ctaPrimaryLabel,
              ctaSecondaryLabel, stripItems[], featureHeading,
              featureBlurbs[], communityHeading, communityBody },
  seo:      { description, keywords[] }
}
```

### `data/menu.json`

```ts
{
  specials: MenuItem[],
  categories: [{ id, name, description?, items: MenuItem[] }, ...]
}

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;        // dollars, two decimals
  available: boolean;   // false = sold out, hidden from ordering
  tags?: string[];
}
```

### `data/orders.json`

Orders placed through the site are appended here (kept to the latest 500 for
the demo). In a real rollout you'd mirror these into a POS, a Google Sheet, or
a text alert — `src/lib/data.ts#appendOrder` is the single integration point.

---

## Key files

- `src/lib/data.ts` — read/write JSON content. The only place that touches the
  filesystem. Swap this one file to move to Postgres, Sanity, etc.
- `src/lib/hours.ts` — open/closed logic. Handles the shop's timezone properly
  without pulling in a date library.
- `src/lib/cart.ts` — Zustand cart + totals. Persists through refreshes.
- `src/lib/auth.ts` — single-password session w/ HMAC-signed cookie. Small
  enough to replace with NextAuth/Auth.js later without touching admin pages.
- `src/middleware.ts` — enforces admin auth for everything under `/admin/*`
  except `/admin/login`.
- `src/components/` — `Header`, `Footer`, `Hero`, `OpenStatus`, `MenuCard`,
  `Button`, `MobileNav`, `CartButton`, `AdminShell`, `SectionHeading`.
- `src/app/api/orders/route.ts` — server-side order acceptance, **re-prices
  from the menu** so a compromised client can't cheat totals.

---

## Admin / owner CMS

Single shared password (set `ADMIN_PASSWORD` in `.env`). Logs in at
`/admin/login` and sets an 8-hour HMAC-signed session cookie.

Editable from the dashboard:

- **Hours** — per-day open/close time or Closed, plus a posted note
  ("Closed July 4th")
- **Menu** — add/remove categories, add/remove items, edit names, descriptions,
  prices, tags, sold-out flag. Add or remove specials.
- **About** — heading, body paragraphs, awards list
- **Homepage** — hero kicker/title/subtitle, CTA labels, ticker strip,
  three feature blurbs, community block
- **Contact** — phone, email, Instagram/Facebook URLs, full address
  (auto-rebuilds the map embed + directions link)
- **Orders** — view the pickup queue and flip tickets through statuses
  (New → On the grill → Ready → Picked up)

Content saves trigger `revalidatePath('/', 'layout')` so customer pages pick
up changes immediately.

---

## Design direction

The brand read on every page:

- **Typography**: Oswald (condensed, diner marquee) for headings, Inter for
  body, Patrick Hand (handwritten chalk) for accents like "from the
  chalkboard" and kicker labels.
- **Palette**: mustard yellow, ketchup red, charred char-grey, paper cream.
  Background has a subtle dotted texture to feel like butcher paper.
- **Accent flourishes**: yellow tape strip across hero headline, hand-drawn
  kickers, "chalkboard" aside on the homepage with the week's hours.
- **Not used**: stock photography, generic gradient buttons, big corporate
  heroes. The illustrations are inline SVG (see `components/Hero.tsx`) so the
  shop owner can't accidentally replace them with a stock photo.

Mobile-first: every page lays out single-column at small widths, the nav
collapses to a slide-out drawer, buttons are phone-sized, CTAs never live
below the fold.

---

## Implementation plan (if this were a real project)

**Phase 1 — Shippable MVP (this repo)**
- Marketing pages + full menu + pickup order flow + owner admin
- JSON-backed content
- Deploy to Vercel, domain pointed in minutes

**Phase 2 — Real ordering ops**
- Swap the in-memory `appendOrder` for a Twilio SMS hook to the owner's
  phone + an emailed ticket
- Add Square or Stripe Checkout for online payment (keep "pay at window" as
  an option)
- Print-friendly kitchen ticket view at `/admin/orders/:id/print`

**Phase 3 — Scale if needed**
- Move `data/*.json` to Postgres (replace `src/lib/data.ts` only)
- Add Auth.js with email magic-link if the owner adds staff
- Add image uploads for menu items via Vercel Blob / R2
- Loyalty punch-card (one field on the order record + a per-phone lookup)

Each phase only replaces a single file / module, which is the point of the
boring JSON foundation.

---

## Accessibility & performance notes

- All interactive elements have visible focus styles
- Color contrast meets WCAG AA on primary CTAs and body text
- Cart state hydrated after mount to avoid SSR mismatch
- Homepage + location pages are server-rendered with short `revalidate`, so
  the first paint is HTML
- No client JS required to view the menu or location page
- Pages weigh < 100KB gzipped on first load (Tailwind only ships the classes
  it finds in `src/**`)

---

## Files the owner will actually touch

1. **`.env`** — set the admin password
2. That's it. Everything else flows through the admin dashboard

If you hand this to a developer to deploy: push to Vercel, set the two env
vars in the Vercel dashboard, point `mutts13th.com` at it. Done.

---

Made with grease in St. Cloud. 🍔
