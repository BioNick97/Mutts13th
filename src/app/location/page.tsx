import { getSite } from "@/lib/data";
import SectionHeading from "@/components/SectionHeading";
import OpenStatus from "@/components/OpenStatus";
import { LinkButton } from "@/components/Button";
import { prettyTime } from "@/lib/hours";

export const revalidate = 30;
export const metadata = {
  title: "Find us",
  description:
    "Visit Mutt's on 13th in Saint Cloud, Florida. Hours, phone, and directions.",
};

export default async function LocationPage() {
  const site = await getSite();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
      <SectionHeading
        kicker="Find us"
        title="Corner of 192 & Minnesota"
        description={site.location.neighborhood}
      />

      <div className="mt-8 grid gap-6 sm:mt-10 lg:grid-cols-[1.1fr,1fr] lg:gap-10">
        <div className="overflow-hidden rounded-2xl border-2 border-char-900/10 shadow-paper">
          <iframe
            title="Mutt's on 13th map"
            src={site.location.mapsEmbedUrl}
            className="block h-64 w-full border-0 xs:h-72 sm:h-96 lg:h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="space-y-5 sm:space-y-6">
          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 sm:p-6">
            <p className="font-hand text-lg text-ketchup-500">Address</p>
            <address className="mt-1 not-italic text-base font-semibold text-char-900 sm:text-lg">
              {site.location.line1}
              <br />
              {site.location.line2}
            </address>
            <div className="mt-4 flex flex-col gap-2.5 xs:flex-row xs:flex-wrap sm:gap-3">
              <LinkButton
                href={site.location.mapsUrl}
                className="justify-center xs:justify-start"
              >
                📍 Get directions
              </LinkButton>
              <a
                href={site.contact.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-char-900/15 px-4 py-2.5 font-display text-sm uppercase"
              >
                📞 {site.contact.phone}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-hand text-lg text-ketchup-500">Hours</p>
              <OpenStatus site={site} />
            </div>
            <ul className="mt-3 divide-y divide-char-900/10">
              {site.hours.weekly.map((d) => (
                <li
                  key={d.day}
                  className="flex items-center justify-between gap-3 py-2 text-sm sm:text-base"
                >
                  <span className="font-semibold">{d.day}</span>
                  <span className="text-right text-char-800/85">
                    {d.closed || !d.open || !d.close
                      ? "Closed"
                      : `${prettyTime(d.open)} – ${prettyTime(d.close)}`}
                  </span>
                </li>
              ))}
            </ul>
            {site.hours.note && (
              <p className="mt-4 font-hand text-base text-char-800/90 sm:text-lg">
                {site.hours.note}
              </p>
            )}
          </div>

          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-5 sm:p-6">
            <p className="font-hand text-lg text-ketchup-500">Holler at us</p>
            <ul className="mt-3 space-y-2 text-sm text-char-800 sm:text-base">
              <li>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="break-words underline underline-offset-4"
                >
                  ✉️ {site.contact.email}
                </a>
              </li>
              {site.contact.instagram && (
                <li>
                  <a
                    href={site.contact.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4"
                  >
                    📸 Instagram
                  </a>
                </li>
              )}
              {site.contact.facebook && (
                <li>
                  <a
                    href={site.contact.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4"
                  >
                    👍 Facebook
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
