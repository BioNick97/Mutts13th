import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSite } from "@/lib/data";
import * as repo from "@/lib/repo";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

async function save(formData: FormData) {
  "use server";
  const featureBlurbs = [0, 1, 2].map((i) => ({
    title: String(formData.get(`featureTitle-${i}`) ?? "").trim(),
    body: String(formData.get(`featureBody-${i}`) ?? "").trim(),
  }));

  await repo.site.updateHomepage({
    heroKicker: String(formData.get("heroKicker") ?? "").trim(),
    heroTitle: String(formData.get("heroTitle") ?? "").trim(),
    heroSubtitle: String(formData.get("heroSubtitle") ?? "").trim(),
    ctaPrimaryLabel: String(formData.get("ctaPrimaryLabel") ?? "").trim(),
    ctaSecondaryLabel: String(formData.get("ctaSecondaryLabel") ?? "").trim(),
    featureHeading: String(formData.get("featureHeading") ?? "").trim(),
    communityHeading: String(formData.get("communityHeading") ?? "").trim(),
    communityBody: String(formData.get("communityBody") ?? "").trim(),
    stripItems: String(formData.get("stripItems") ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    featureBlurbs,
  });

  await repo.logAudit({
    action: "homepage.update",
    entity: "site",
    actorLabel: "owner (shared password)",
  });
  revalidatePath("/", "layout");
  redirect("/admin/homepage?saved=1");
}

export default async function AdminHomepage({
  searchParams,
}: {
  searchParams: { saved?: string };
}) {
  const site = await getSite();
  const hp = site.homepage;

  return (
    <AdminShell>
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl uppercase">Homepage copy</h2>
        <p className="mt-1 text-char-800/80">
          All the text on the front page lives here.
        </p>

        {searchParams.saved && (
          <p className="mt-4 rounded-md bg-green-100 px-3 py-2 text-green-900">
            Saved.
          </p>
        )}

        <form action={save} className="mt-6 space-y-4">
          <Section title="Hero">
            <Field label="Kicker" name="heroKicker" defaultValue={hp.heroKicker} />
            <Field label="Title" name="heroTitle" defaultValue={hp.heroTitle} />
            <Long label="Subtitle" name="heroSubtitle" defaultValue={hp.heroSubtitle} />
            <Field label="Primary CTA label" name="ctaPrimaryLabel" defaultValue={hp.ctaPrimaryLabel} />
            <Field label="Secondary CTA label" name="ctaSecondaryLabel" defaultValue={hp.ctaSecondaryLabel} />
            <Long label="Ticker strip (one per line)" name="stripItems" defaultValue={hp.stripItems.join("\n")} rows={4} />
          </Section>

          <Section title="Feature blurbs">
            <Field label="Section heading" name="featureHeading" defaultValue={hp.featureHeading} />
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-lg border border-char-900/10 bg-cream-50 p-3"
              >
                <Field
                  label={`#${i + 1} title`}
                  name={`featureTitle-${i}`}
                  defaultValue={hp.featureBlurbs[i]?.title ?? ""}
                />
                <Long
                  label={`#${i + 1} body`}
                  name={`featureBody-${i}`}
                  defaultValue={hp.featureBlurbs[i]?.body ?? ""}
                  rows={3}
                />
              </div>
            ))}
          </Section>

          <Section title="Community block">
            <Field
              label="Heading"
              name="communityHeading"
              defaultValue={hp.communityHeading}
            />
            <Long
              label="Body"
              name="communityBody"
              defaultValue={hp.communityBody}
              rows={4}
            />
          </Section>

          <button className="rounded-md bg-ketchup-500 px-5 py-2.5 font-display uppercase text-cream-50 hover:bg-ketchup-600">
            Save homepage
          </button>
        </form>
      </div>
    </AdminShell>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border-2 border-char-900/10 bg-mustard-50 p-4">
      <h3 className="font-hand text-lg text-ketchup-500">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
function Field({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
      />
    </label>
  );
}
function Long({ label, name, defaultValue, rows = 3 }: { label: string; name: string; defaultValue: string; rows?: number }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
      />
    </label>
  );
}
