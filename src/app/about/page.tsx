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
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
      <SectionHeading kicker="Our story" title={site.about.heading} />

      <div className="mt-6 max-w-none text-base leading-relaxed text-char-800/95 sm:text-lg">
        {site.about.body.split("\n\n").map((p, i) => (
          <p key={i} className="mt-4 first:mt-0 sm:mt-5">
            {p}
          </p>
        ))}
      </div>

      {site.about.awards && site.about.awards.length > 0 && (
        <aside className="mt-8 rounded-2xl border-2 border-dashed border-mustard-400 bg-mustard-50 p-5 sm:mt-10 sm:p-6">
          <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
            🏆 What the neighbors said
          </p>
          <ul className="mt-3 grid gap-2 text-sm text-char-800 sm:grid-cols-2 sm:text-base">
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

      <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap">
        <LinkButton href="/menu" className="justify-center sm:justify-start">
          Peek at the menu
        </LinkButton>
        <LinkButton
          href="/location"
          variant="secondary"
          className="justify-center sm:justify-start"
        >
          Come say hi
        </LinkButton>
      </div>
    </div>
  );
}
