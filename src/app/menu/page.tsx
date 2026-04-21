import { getMenu, getSite } from "@/lib/data";
import SectionHeading from "@/components/SectionHeading";
import MenuCard from "@/components/MenuCard";
import OpenStatus from "@/components/OpenStatus";
import { LinkButton } from "@/components/Button";

export const revalidate = 30;

export const metadata = {
  title: "Menu",
  description:
    "Smashed burgers, all-beef dogs, real milkshakes. The Mutt's on 13th menu.",
};

export default async function MenuPage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          kicker="The menu"
          title="What we're cooking"
          description="Everything's made to order. If you don't see what you want, holler at the window."
        />
        <div className="flex flex-wrap items-center gap-3">
          <OpenStatus site={site} />
          <LinkButton href="/order">Start a pickup order</LinkButton>
        </div>
      </div>

      {/* Quick-jump nav */}
      <nav className="mt-6 flex flex-wrap gap-2 border-y border-char-900/10 py-3">
        {menu.specials.length > 0 && (
          <a
            href="#specials"
            className="rounded-full bg-ketchup-500 px-3 py-1 text-sm font-display uppercase tracking-wide text-cream-50"
          >
            ⚡ Specials
          </a>
        )}
        {menu.categories.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="rounded-full border border-char-900/15 px-3 py-1 text-sm font-display uppercase tracking-wide hover:bg-char-900/5"
          >
            {c.name}
          </a>
        ))}
      </nav>

      {/* Specials */}
      {menu.specials.filter((s) => s.available).length > 0 && (
        <section id="specials" className="mt-10">
          <SectionHeading
            kicker="Running this week only"
            title="Specials"
          />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {menu.specials
              .filter((s) => s.available)
              .map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
          </div>
        </section>
      )}

      {/* Categories */}
      {menu.categories.map((cat) => (
        <section id={cat.id} key={cat.id} className="mt-14 scroll-mt-24">
          <SectionHeading
            kicker={cat.description ?? ""}
            title={cat.name}
          />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cat.items.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}

      <div className="mt-16 rounded-xl bg-mustard-100 p-6 text-center">
        <p className="font-hand text-xl text-ketchup-500">A quick note</p>
        <p className="mt-1 text-char-800">
          Prices and items change when things are in season. If it shows as
          sold out, it really is — we'd rather run out than sell something we
          don't love.
        </p>
      </div>
    </div>
  );
}
