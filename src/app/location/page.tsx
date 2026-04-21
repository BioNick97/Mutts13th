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
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <SectionHeading
        kicker="Find us"
        title="Corner of 192 & Minnesota"
        description={site.location.neighborhood}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr,1fr]">
        <div className="overflow-hidden rounded-2xl border-2 border-char-900/10 shadow-paper">
          <iframe
            title="Mutt's on 13th map"
            src={site.location.mapsEmbedUrl}
            className="h-80 w-full sm:h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
            <p className="font-hand text-lg text-ketchup-500">Address</p>
            <address className="mt-1 not-italic text-lg font-semibold text-char-900">
              {site.location.line1}
              <br />
              {site.location.line2}
            </address>
            <div className="mt-4 flex flex-wrap gap-3">
              <LinkButton href={site.location.mapsUrl}>
                📍 Get directions
              </LinkButton>
              <a
                href={site.contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-md border border-char-900/15 px-4 py-2.5 font-display uppercase text-sm"
              >
                📞 {site.contact.phone}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
            <div className="flex items-center justify-between">
              <p className="font-hand text-lg text-ketchup-500">Hours</p>
              <OpenStatus site={site} />
            </div>
            <ul className="mt-3 divide-y divide-char-900/10">
              {site.hours.weekly.map((d) => (
                <li
                  key={d.day}
                  className="flex items-center justify-between py-2"
                >
                  <span className="font-semibold">{d.day}</span>
                  <span className="text-char-800/85">
                    {d.closed || !d.open || !d.close
                      ? "Closed"
                      : `${prettyTime(d.open)} – ${prettyTime(d.close)}`}
                  </span>
                </li>
              ))}
            </ul>
            {site.hours.note && (
              <p className="mt-4 font-hand text-lg text-char-800/90">
                {site.hours.note}
              </p>
            )}
          </div>

          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6">
            <p className="font-hand text-lg text-ketchup-500">Holler at us</p>
            <ul className="mt-3 space-y-2 text-char-800">
              <li>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="underline underline-offset-4"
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
