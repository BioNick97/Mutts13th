# Mutt's on 13th — Website

An independent website-refresh concept for Mutt's on 13th (Saint Cloud, FL).
It includes customer pages, an owner admin dashboard, and an optional pickup
ordering flow. It is not commissioned or endorsed by the restaurant.

Online ordering is off by default and remains unavailable until the owner has
confirmed every available item's price and approved the operating workflow.

---

## Stack

- **Next.js 16** (App Router, React Server Components, Server Actions)
- **TypeScript** (strict)
- **Tailwind CSS** with a custom diner palette (mustard / ketchup / char / cream)
- **Zustand** for the cart (persisted to `localStorage`)
- **PostgreSQL + Prisma 5** — one database holds business info, hours,
  menu, specials, orders, admin users, and an audit log
- **Repository layer** (`src/lib/repo/*`) — the only place the app touches
  the database. Routes, server actions, and pages all go through it.
- Next proxy for admin route protection
- HMAC-signed cookie sessions (no external auth service for MVP)

### Why this stack?

A family shop doesn't need Sanity + Stripe + Auth0 + a separate kitchen
printer service to sell burgers. Next.js + Postgres is enough to power the
whole site and the owner admin — fast on a single small VPS or Vercel + a
managed Postgres add-on, trivial to back up (`pg_dump`), and every concern
(data, auth, payments) is replaceable in isolation if the shop grows.

---

## Run it

You need Node 20.9+ and a local Postgres server.

```bash
cp .env.example .env
# edit DATABASE_URL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET
# leave NEXT_PUBLIC_ENABLE_ONLINE_ORDERING=false for concepts/previews

# 1. Create the database (one time)
createdb mutts13th

# 2. Install and generate the Prisma client
npm install

# 3. Apply the schema
npm run db:migrate        # runs prisma migrate dev

# 4. Seed starter content (menu, hours, homepage copy, an owner user)
npm run db:seed

# 5. Go
npm run dev               # http://localhost:3000
npm run build && npm start   # production
```

Other useful scripts:

```bash
npm run db:generate         # regenerate the Prisma client only
npm run db:migrate:deploy   # run pending migrations in production
npm run db:reset            # drop + re-migrate + re-seed (dev only!)
npm run db:studio           # open Prisma Studio to browse data
```

Visit:

- `/` — homepage
- `/menu` — full menu
- `/order` — pickup cart + checkout (only when ordering is explicitly enabled)
- `/location` — hours, map, phone, directions
- `/about` — the story
- `/admin` — owner dashboard (redirects to `/admin/login`)

---

## Site structure

```
/                      Homepage — hero, specials, featured menu, community, CTA
/menu                  Full menu with anchor nav per category
/order                 Optional pickup order builder; redirects to /menu when disabled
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

Everything owner-editable lives in Postgres. The Prisma schema
(`prisma/schema.prisma`) is the source of truth; the table groups below are
the human-readable version.

### Business config (all 1:1 with a single Business row, id = 1)

- **Business** — name, shortName, tagline, emoji
- **BusinessHours** — one row per weekday (`MON…SUN`) with `isClosed`, `open`,
  `close`, plus an optional posted `note` field on Business ("Closed July 4th")
- **About** — heading, body, awards[]
- **Contact** — phone, phoneHref, email, instagram, facebook
- **Location** — line1, line2, neighborhood, mapsUrl, mapsEmbedUrl
- **Homepage** — hero copy, CTA labels, community block, ticker strip,
  plus 0..n **FeatureBlurb** children (positioned list)
- **SeoSettings** — description, keywords[]

### Menu

- **MenuCategory** — name, description, position, archived
- **MenuItem** — name, description, priceCents (nullable for "market price"),
  available (sold-out toggle), position, archived, tags[]
- **Tag** + **MenuItemTag** — simple many-to-many for badges like "spicy",
  "veggie", "gluten-free bun available"
- **CategoryModifier** / **ItemModifier** — reusable add-ons attached at the
  category or item level ("add bacon +$2", "no onions")
- **Special** — one-off items shown on the homepage + `/menu`; can be marked
  unavailable without being deleted (preserves order history)

Archived rows stay in the database so historical orders that reference them
still resolve. They're filtered out of the customer-facing reads.

### Orders

- **Order** — id, contact (name, phone, email), pickupTime, notes,
  `subtotalCents`, `taxCents`, `totalCents`, `status`
  (`PENDING | ACCEPTED | PREPARING | READY | COMPLETED | CANCELLED`), createdAt
- **OrderLine** — one row per line in the cart, with a price snapshot
  (`unitPriceCents`, `lineTotalCents`) so changing the menu later doesn't
  rewrite history

### Auth / audit

- **AdminUser** — email, passwordHash, role (`OWNER | STAFF`). The MVP still
  uses a single shared password from `ADMIN_PASSWORD`, but the table is in
  place so swapping to Auth.js only touches `src/lib/auth.ts`.
- **AuditLog** — every admin write (menu.save, hours.update, etc.) is logged
  with `action`, `entity`, `entityId?`, `actorLabel`, and a JSON `metadata`
  blob. Logging is fail-soft: a broken audit row never blocks a save.

### Money

Prices live in the DB as integer **cents** and are converted to dollars at the
repo boundary (`src/lib/repo/menu.ts`). UI code never deals with cents. A
A null price means "no confirmed price set." Online ordering stays disabled
unless it is explicitly enabled and every available item has a price.

---

## Data access layer

Everything that reads or writes the database goes through `src/lib/repo/`:

```
src/lib/repo/
  index.ts     barrel — `import * as repo from "@/lib/repo"`
  site.ts      business, hours, about, contact, location, homepage, seo
  menu.ts      categories, items, specials, modifiers, tags
  orders.ts    create / list / status transitions
  audit.ts     append-only audit log (fail-soft)
```

Callers write things like:

```ts
import * as repo from "@/lib/repo";

const site = await repo.site.getSite();
await repo.site.updateHours(weekly, note);
const menu = await repo.menu.getMenu();
await repo.menu.setItemAvailability(itemId, false);
const order = await repo.orders.createOrder({ contact, lines, notes });
await repo.logAudit({ action: "menu.save", entity: "menu", actorLabel });
```

No page, route handler, or server action opens a Prisma client directly —
swapping Postgres for something else is a single-file change.

### Backwards-compatible facade

`src/lib/data.ts` re-exports the repo functions under their old names
(`getSite`, `saveSite`, `getMenu`, `saveMenu`, `appendOrder`,
`updateOrderStatus`) so anything still importing the old module keeps working.
New code should import from `@/lib/repo` directly.

---

## Key files

- `src/lib/repo/*` — database reads/writes. See above.
- `src/lib/data.ts` — thin backwards-compat facade over the repo layer.
- `src/lib/hours.ts` — open/closed logic. Handles the shop's timezone properly
  without pulling in a date library.
- `src/lib/cart.ts` — Zustand cart + totals. Persists through refreshes.
- `src/lib/format.ts` — `money()` and `slugify()` helpers shared across
  server + client.
- `src/lib/auth.ts` — single-password session with HMAC-signed cookie. Small
  enough to replace with NextAuth/Auth.js later without touching admin pages.
- `src/proxy.ts` — enforces admin auth for everything under `/admin/*`
  except `/admin/login`.
- `src/app/api/orders/route.ts` — server-side order acceptance. **Re-prices
  every line from the current menu** so a compromised client can't cheat
  totals.
- `prisma/schema.prisma` — the data model.
- `prisma/seed.ts` — idempotent seeder. Reads `data/*.json` (the old content
  source) and upserts it into Postgres. Safe to run repeatedly.

---

## Seeding from the legacy JSON files

The `data/*.json` files are kept in the repo as the authoritative "starter
content" the shop launched with. `npm run db:seed` reads them and upserts
them into Postgres — it's idempotent, so running it twice won't duplicate
anything.

After go-live, the JSON files are _not_ the source of truth anymore; the
database is. Owner edits happen in the admin dashboard and write straight to
Postgres. The JSON files are only used:

1. On first deploy to bootstrap a fresh database.
2. As a fallback / golden source when resetting a dev database
   (`npm run db:reset`).

---

## Admin / owner CMS

Single shared password (set `ADMIN_PASSWORD` in `.env`). Owner logs in at
`/admin/login` and gets an 8-hour HMAC-signed session cookie. Every admin
save writes an `AuditLog` row so we have an answer to "who changed the menu
last week?" even in the single-password world.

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
  (Pending → Accepted → Preparing → Ready → Completed, or Cancelled)

Content saves trigger `revalidatePath('/', 'layout')` so customer pages pick
up changes immediately.

### Future AI-assisted edits

Because every write is one narrow function on the repo layer
(`repo.site.updateHours`, `repo.menu.setItemAvailability`, etc.) and every
write is audited, hooking in a "help me update the menu" assistant is a
matter of giving the model a tool wrapper that calls those functions. The
data layer is the stable contract.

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

**Phase 1 — Reviewable concept (this repo)**
- Responsive marketing pages + full menu + owner admin
- Postgres-backed content and audit log of every admin save
- Owner confirmation of content, pricing, assets, and preferred ordering path

**Phase 2 — Owner-approved ordering**
- Prefer linking to the restaurant's existing Clover/POS ordering workflow
- Scope custom ordering, payment, notifications, and kitchen operations as a
  separate engagement if the existing workflow is not sufficient

**Phase 3 — Scale if needed**
- Swap the shared-password auth for Auth.js with email magic-link (AdminUser
  table is already there)
- Add image uploads for menu items via Vercel Blob / R2
- Loyalty punch-card (one table keyed on phone number + a per-phone lookup)
- Point `src/lib/repo/*` at a read replica / a caching layer if traffic
  warrants it

Each phase only touches one layer of the app, which is the point of keeping
all DB access behind the repo layer.

---

## Accessibility & performance notes

- All interactive elements have visible focus styles
- Color contrast meets WCAG AA on primary CTAs and body text
- Cart state hydrated after mount to avoid SSR mismatch
- Homepage + location pages are server-rendered with short `revalidate`, so
  the first paint is HTML
- No client JS required to view the menu or location page
- Responsive overflow is covered by Playwright checks at 320, 390, and 430px

---

## Files the owner will actually touch

1. **`.env`** — set the admin password and database URL (one-time, during
   deploy)
2. That's it. Everything else flows through the admin dashboard.

If you hand this to a developer to deploy: push to Vercel, provision a
Postgres, set `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and
`NEXT_PUBLIC_ENABLE_ONLINE_ORDERING`, then run `npm run db:migrate:deploy` and
the appropriate seed command. Keep ordering disabled until prices and workflow
are confirmed by the owner.

---

Made with grease in St. Cloud. 🍔
