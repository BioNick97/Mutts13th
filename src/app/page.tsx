import Link from "next/link";
import { getMenu, getSite } from "@/lib/data";
import Hero from "@/components/Hero";
import SectionHeading from "@/components/SectionHeading";
import { LinkButton } from "@/components/Button";
import MenuCard from "@/components/MenuCard";
import { prettyTime } from "@/lib/hours";

// Content lives in JSON; refresh often so admin edits show up fast.
export const revalidate = 30;

export default async function HomePage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  const hp = site.homepage;

  const burgers = menu.categories.find((c) => c.id === "burgers");
  const featured = (burgers?.items ?? [])
    .filter((i) => i.available)
    .slice(0, 3);

  return (
    <>
      <Hero site={site} />

      {/* Specials strip */}
      {menu.specials.filter((s) => s.available).length > 0 && (
        <section className="bg-ketchup-500 text-cream-50">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-hand text-lg text-mustard-200">
                This week at the shop
              </p>
              <h3 className="font-display text-2xl uppercase">
                Specials! {menu.specials[0]?.name}
                {menu.specials[1] && <> · {menu.specials[1].name}</>}
              </h3>
            </div>
            <LinkButton href="/menu#specials" variant="secondary">
              See the specials
            </LinkButton>
          </div>
        </section>
      )}

      {/* What we're famous for */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          kicker="What we're famous for"
          title={hp.featureHeading}
          align="center"
          className="mx-auto"
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {hp.featureBlurbs.map((b, i) => (
            <div
              key={i}
              className="rounded-xl border-2 border-char-900/10 bg-cream-50 p-6 shadow-paper"
            >
              <span className="font-hand text-lg text-ketchup-500">
                №{i + 1}
              </span>
              <h3 className="mt-2 font-display text-2xl uppercase">
                {b.title}
              </h3>
              <p className="mt-3 text-char-800/90">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top of the menu */}
      {featured.length > 0 && (
        <section className="bg-mustard-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                kicker="Top of the menu"
                title="Straight from the flat-top"
                description="The stuff folks drive across Osceola County for. Tap to add, pick it up hot."
              />
              <LinkButton href="/menu" variant="ghost">
                See the full menu →
              </LinkButton>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Community */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <SectionHeading
              kicker="Our people"
              title={hp.communityHeading}
              description={hp.communityBody}
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/about" variant="secondary">
                Our story
              </LinkButton>
              <LinkButton href="/location" variant="ghost">
                Find the shop
              </LinkButton>
            </div>
          </div>

          <aside className="rounded-2xl border-2 border-dashed border-char-900/20 bg-cream-50 p-6">
            <p className="font-hand text-xl text-ketchup-500">
              ✏️ From the chalkboard
            </p>
            <ul className="mt-3 space-y-2 text-char-800">
              {site.hours.weekly.map((d) => (
                <li key={d.day} className="flex justify-between">
                  <span className="font-semibold">{d.day}</span>
                  <span>
                    {d.closed || !d.open || !d.close
                      ? "Closed"
                      : `${prettyTime(d.open)}–${prettyTime(d.close)}`}
                  </span>
                </li>
              ))}
            </ul>
            {site.hours.note && (
              <p className="mt-4 font-hand text-lg text-char-800">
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
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6">
          <p className="font-hand text-xl text-mustard-300">Hungry yet?</p>
          <h2 className="font-display text-4xl uppercase sm:text-5xl">
            Smash a burger today.
          </h2>
          <p className="max-w-xl text-cream-100/90">
            Pick it up hot at the window or give us a holler. Either way, we
            saved you a seat on the curb.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <LinkButton href="/order" size="lg">
              🍔 Order Pickup
            </LinkButton>
            <a
              href={site.contact.phoneHref}
              className="inline-flex items-center gap-2 rounded-md border-2 border-cream-50/30 px-6 py-3 font-display uppercase"
            >
              📞 Call {site.contact.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
