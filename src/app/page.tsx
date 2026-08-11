import Link from "next/link";
import { getMenu, getSite } from "@/lib/data";
import Hero from "@/components/Hero";
import SectionHeading from "@/components/SectionHeading";
import { LinkButton } from "@/components/Button";
import MenuCard from "@/components/MenuCard";
import { prettyTime } from "@/lib/hours";
import { isOnlineOrderingAvailable } from "@/lib/ordering";

// Content lives in JSON; refresh often so admin edits show up fast.
export const revalidate = 30;

export default async function HomePage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  const hp = site.homepage;
  const orderingEnabled = isOnlineOrderingAvailable(menu);

  const burgers = menu.categories.find((c) => c.id === "burgers");
  const featured = (burgers?.items ?? [])
    .filter((i) => i.available)
    .slice(0, 3);

  return (
    <>
      <Hero site={site} orderingEnabled={orderingEnabled} />

      {/* Specials strip */}
      {menu.specials.filter((s) => s.available).length > 0 && (
        <section className="bg-ketchup-500 text-cream-50">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-6 sm:px-6">
            <div className="min-w-0">
              <p className="font-hand text-base text-mustard-200 sm:text-lg">
                This week at the shop
              </p>
              <h3 className="font-display text-xl uppercase leading-tight sm:text-2xl">
                Specials! {menu.specials[0]?.name}
                {menu.specials[1] && <> · {menu.specials[1].name}</>}
              </h3>
            </div>
            <LinkButton
              href="/menu#specials"
              variant="secondary"
              className="self-start sm:self-auto"
            >
              See the specials
            </LinkButton>
          </div>
        </section>
      )}

      {/* What we're famous for */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <SectionHeading
          kicker="What we're famous for"
          title={hp.featureHeading}
          align="center"
          className="mx-auto"
        />

        <div className="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
          {hp.featureBlurbs.map((b, i) => (
            <div
              key={i}
              className="rounded-xl border-2 border-char-900/10 bg-cream-50 p-5 shadow-paper sm:p-6"
            >
              <span className="font-hand text-lg text-ketchup-500">
                №{i + 1}
              </span>
              <h3 className="mt-2 font-display text-xl uppercase sm:text-2xl">
                {b.title}
              </h3>
              <p className="mt-3 text-sm text-char-800/90 sm:text-base">
                {b.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Top of the menu */}
      {featured.length > 0 && (
        <section className="bg-mustard-50">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <SectionHeading
                kicker="Top of the menu"
                title="Straight from the flat-top"
                description={
                  orderingEnabled
                    ? "The stuff folks drive across Osceola County for. Tap to add, pick it up hot."
                    : "A preview of the burgers and classics on the menu. Call the shop to confirm current availability and pricing."
                }
              />
              <LinkButton
                href="/menu"
                variant="ghost"
                className="self-start sm:self-auto"
              >
                See the full menu →
              </LinkButton>
            </div>

            <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {featured.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  showAdd={orderingEnabled}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Community */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
          <div>
            <SectionHeading
              kicker="Our people"
              title={hp.communityHeading}
              description={hp.communityBody}
            />
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
              <LinkButton href="/about" variant="secondary">
                Our story
              </LinkButton>
              <LinkButton href="/location" variant="ghost">
                Find the shop
              </LinkButton>
            </div>
          </div>

          <aside className="rounded-2xl border-2 border-dashed border-char-900/20 bg-cream-50 p-5 sm:p-6">
            <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
              ✏️ From the chalkboard
            </p>
            <ul className="mt-3 space-y-2 text-sm text-char-800 sm:text-base">
              {site.hours.weekly.map((d) => (
                <li key={d.day} className="flex justify-between gap-3">
                  <span className="font-semibold">{d.day}</span>
                  <span className="text-right">
                    {d.closed || !d.open || !d.close
                      ? "Closed"
                      : `${prettyTime(d.open)}–${prettyTime(d.close)}`}
                  </span>
                </li>
              ))}
            </ul>
            {site.hours.note && (
              <p className="mt-4 font-hand text-base text-char-800 sm:text-lg">
                {site.hours.note}
              </p>
            )}
            <Link
              href="/location"
              className="mt-4 inline-block text-sm font-semibold underline underline-offset-4"
            >
              Holidays & directions →
            </Link>
          </aside>
        </div>
      </section>

      {/* Big CTA */}
      <section className="bg-char-900 text-cream-50">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-12 text-center sm:gap-6 sm:px-6 sm:py-16">
          <p className="font-hand text-lg text-mustard-300 sm:text-xl">
            Hungry yet?
          </p>
          <h2 className="font-display text-3xl uppercase xs:text-4xl sm:text-5xl">
            Grab a burger today.
          </h2>
          <p className="max-w-xl text-sm text-cream-100/90 sm:text-base">
            Pick it up hot at the window or give us a holler. Either way, we
            saved you a seat on the curb.
          </p>
          <div className="flex w-full flex-col items-stretch justify-center gap-3 xs:w-auto xs:flex-row xs:flex-wrap">
            <LinkButton
              href={orderingEnabled ? "/order" : site.contact.phoneHref}
              size="lg"
              className="justify-center"
            >
              {orderingEnabled ? "🍔 Order Pickup" : "📞 Call to order"}
            </LinkButton>
            <a
              href={site.contact.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-cream-50/30 px-6 py-3 font-display text-base uppercase sm:text-lg"
            >
              📞 Call {site.contact.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
