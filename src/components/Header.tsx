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

export default function Header({ site }: { site: SiteConfig }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-char-900/10 bg-cream-50/95 backdrop-blur supports-[backdrop-filter]:bg-cream-50/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-2xl sm:text-3xl uppercase tracking-tight"
          aria-label={`${site.business.name} home`}
        >
          <span aria-hidden className="text-3xl">
            {site.business.emoji}
          </span>
          <span>
            <span className="text-ketchup-500">Mutt&apos;s</span>
            <span className="text-char-900"> on 13th</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-display uppercase text-sm tracking-wide text-char-800 hover:text-ketchup-500"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <OpenStatus site={site} compact className="hidden sm:inline-flex" />
          <a
            href={site.contact.phoneHref}
            className="hidden rounded-md border border-char-900/15 px-3 py-1.5 text-sm font-semibold text-char-800 hover:bg-char-900/5 lg:inline-flex"
          >
            📞 {site.contact.phone}
          </a>
          <CartButton />
          <MobileNav links={NAV_LINKS} site={site} />
        </div>
      </div>
    </header>
  );
}
