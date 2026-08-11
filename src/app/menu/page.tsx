import { getMenu, getSite } from "@/lib/data";
import SectionHeading from "@/components/SectionHeading";
import MenuCard from "@/components/MenuCard";
import MenuCategoryNav from "@/components/MenuCategoryNav";
import OpenStatus from "@/components/OpenStatus";
import { LinkButton } from "@/components/Button";
import { isOnlineOrderingAvailable } from "@/lib/ordering";

export const revalidate = 30;

export const metadata = {
  title: "Menu",
  description:
    "Burgers, hot dogs, fresh-cut fries, and thick milkshakes. The Mutt's on 13th menu.",
};

export default async function MenuPage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  const orderingEnabled = isOnlineOrderingAvailable(menu);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <SectionHeading
          kicker="The menu"
          title="What we're cooking"
          description="Menu preview — call the shop to confirm current prices and availability."
        />
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <OpenStatus site={site} />
          <LinkButton
            href={orderingEnabled ? "/order" : site.contact.phoneHref}
          >
            {orderingEnabled ? "Start a pickup order" : "Call to order"}
          </LinkButton>
        </div>
      </div>

      {/* Category quick-jump strip. Horizontally scrollable on phones,
          wraps cleanly on tablet/desktop. */}
      <MenuCategoryNav
        className="mt-5"
        categories={menu.categories}
        showSpecials={menu.specials.filter((s) => s.available).length > 0}
      />

      {/* Specials */}
      {menu.specials.filter((s) => s.available).length > 0 && (
        <section id="specials" className="mt-10 scroll-mt-24">
          <SectionHeading kicker="Running this week only" title="Specials" />
          <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {menu.specials
              .filter((s) => s.available)
              .map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  showAdd={orderingEnabled}
                />
              ))}
          </div>
        </section>
      )}

      {/* Categories */}
      {menu.categories.map((cat) => (
        <section id={cat.id} key={cat.id} className="mt-12 scroll-mt-24 sm:mt-14">
          <SectionHeading kicker={cat.description ?? ""} title={cat.name} />
          <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {cat.items.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                showAdd={orderingEnabled}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="mt-12 rounded-xl bg-mustard-100 p-5 text-center sm:mt-16 sm:p-6">
        <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
          A quick note
        </p>
        <p className="mt-1 text-sm text-char-800 sm:text-base">
          This is a concept menu based on publicly available information.
          Please call the shop to confirm current items, prices, and
          availability.
        </p>
      </div>
    </div>
  );
}
