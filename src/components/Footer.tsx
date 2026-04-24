import Link from "next/link";
import type { SiteConfig } from "@/types";
import { prettyTime } from "@/lib/hours";

export default function Footer({ site }: { site: SiteConfig }) {
  return (
    <footer className="mt-16 border-t-4 border-char-900/90 bg-char-900 text-cream-100 sm:mt-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-12 md:grid-cols-4">
        <div>
          <p className="font-display text-xl uppercase text-cream-50 sm:text-2xl">
            <span className="text-mustard-300">Mutt&apos;s</span> on 13th
          </p>
          <p className="mt-2 font-hand text-base text-mustard-200 sm:text-lg">
            {site.business.tagline}
          </p>
          <p className="mt-4 text-sm text-cream-100/80">
            Family-owned in Saint Cloud since 2010.
          </p>
        </div>

        <div>
          <p className="font-display uppercase text-sm tracking-wider text-mustard-200">
            Find us
          </p>
          <address className="mt-3 not-italic text-sm leading-relaxed">
            {site.location.line1}
            <br />
            {site.location.line2}
            {site.location.neighborhood && (
              <>
                <br />
                <span className="text-cream-100/70">
                  {site.location.neighborhood}
                </span>
              </>
            )}
          </address>
          <a
            href={site.location.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm underline underline-offset-4 hover:text-mustard-200"
          >
            Get directions →
          </a>
        </div>

        <div>
          <p className="font-display uppercase text-sm tracking-wider text-mustard-200">
            Hours
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {site.hours.weekly.map((d) => (
              <li key={d.day} className="flex justify-between gap-3">
                <span>{d.day}</span>
                <span className="text-right text-cream-100/80">
                  {d.closed || !d.open || !d.close
                    ? "Closed"
                    : `${prettyTime(d.open)}–${prettyTime(d.close)}`}
                </span>
              </li>
            ))}
          </ul>
          {site.hours.note && (
            <p className="mt-3 font-hand text-mustard-200">{site.hours.note}</p>
          )}
        </div>

        <div>
          <p className="font-display uppercase text-sm tracking-wider text-mustard-200">
            Holler at us
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                className="break-words underline underline-offset-4 hover:text-mustard-200"
                href={site.contact.phoneHref}
              >
                📞 {site.contact.phone}
              </a>
            </li>
            <li>
              <a
                className="break-words underline underline-offset-4 hover:text-mustard-200"
                href={`mailto:${site.contact.email}`}
              >
                ✉️ {site.contact.email}
              </a>
            </li>
            {site.contact.instagram && (
              <li>
                <a
                  className="underline underline-offset-4 hover:text-mustard-200"
                  href={site.contact.instagram}
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram
                </a>
              </li>
            )}
            {site.contact.facebook && (
              <li>
                <a
                  className="underline underline-offset-4 hover:text-mustard-200"
                  href={site.contact.facebook}
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook
                </a>
              </li>
            )}
          </ul>
          <Link
            href="/admin"
            className="mt-6 inline-block text-xs text-cream-100/50 hover:text-cream-100"
          >
            Owner login
          </Link>
        </div>
      </div>

      <div className="border-t border-cream-100/10 px-4 py-4 text-center text-xs text-cream-100/60 sm:px-6">
        © {new Date().getFullYear()} {site.business.name}. Made with grease in
        St. Cloud, FL.
      </div>
    </footer>
  );
}
