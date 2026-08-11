import Link from "next/link";
import type { SiteConfig } from "@/types";
import OpenStatus from "./OpenStatus";
import CartButton from "./CartButton";
import MobileNav from "./MobileNav";

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/order", label: "Order Pickup" },
  { href: "/location", label: "Find Us" },
  { href: "/about", label: "About" },
];

export default function Header({
  site,
  orderingEnabled,
}: {
  site: SiteConfig;
  orderingEnabled: boolean;
}) {
  const navLinks = orderingEnabled
    ? NAV_LINKS
    : NAV_LINKS.filter((link) => link.href !== "/order");

  return (
    // `fixed` instead of `sticky` because globals.css sets `overflow-x: hidden`
    // on html/body, which breaks position: sticky on mobile Safari. A matching
    // spacer is rendered in the root layout so content doesn't slip under it.
    <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-char-900/10 bg-cream-50/95 backdrop-blur supports-[backdrop-filter]:bg-cream-50/80">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2.5 xs:gap-3 xs:px-4 xs:py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-1.5 font-display text-lg uppercase leading-none tracking-tight xs:text-xl sm:text-2xl md:text-3xl"
          aria-label={`${site.business.name} home`}
        >
          <span aria-hidden className="text-2xl xs:text-2xl sm:text-3xl">
            {site.business.emoji}
          </span>
          <span className="truncate">
            <span className="text-ketchup-500">Mutt&apos;s</span>
            <span className="text-char-900"> on 13th</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-5 md:flex lg:gap-6">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-display uppercase text-sm tracking-wide text-char-800 hover:text-ketchup-500"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 xs:gap-2 sm:gap-3">
          <OpenStatus site={site} compact className="hidden xs:inline-flex" />
          <a
            href={site.contact.phoneHref}
            className="hidden rounded-md border border-char-900/15 px-3 py-1.5 text-sm font-semibold text-char-800 hover:bg-char-900/5 lg:inline-flex"
          >
            <span aria-hidden className="mr-1">📞</span>
            {site.contact.phone}
          </a>
          {orderingEnabled && <CartButton />}
          <MobileNav links={navLinks} site={site} />
        </div>
      </div>
    </header>
  );
}
