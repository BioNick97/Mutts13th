import { getSite } from "@/lib/data";
import SectionHeading from "@/components/SectionHeading";
import { LinkButton } from "@/components/Button";

export const revalidate = 60;
export const metadata = {
  title: "About",
  description: "The story behind Mutt's on 13th.",
};

export default async function AboutPage() {
  const site = await getSite();

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6">
      <SectionHeading
        kicker="Our story"
        title={site.about.heading}
      />

      <div className="mt-6 max-w-none text-lg leading-relaxed text-char-800/95">
        {site.about.body.split("\n\n").map((p, i) => (
          <p key={i} className="mt-5 first:mt-0">
            {p}
          </p>
        ))}
      </div>

      {site.about.awards && site.about.awards.length > 0 && (
        <aside className="mt-10 rounded-2xl border-2 border-dashed border-mustard-400 bg-mustard-50 p-6">
          <p className="font-hand text-xl text-ketchup-500">
            🏆 What the neighbors said
          </p>
          <ul className="mt-3 grid gap-2 text-char-800 sm:grid-cols-2">
            {site.about.awards.map((a, i) => (
              <li key={i} className="flex items-start gap-2">
                <span aria-hidden className="mt-0.5 text-mustard-400">
                  ★
                </span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <LinkButton href="/menu">Peek at the menu</LinkButton>
        <LinkButton href="/location" variant="secondary">
          Come say hi
        </LinkButton>
      </div>
    </div>
  );
}
