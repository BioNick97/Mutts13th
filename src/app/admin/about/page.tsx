import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSite } from "@/lib/data";
import * as repo from "@/lib/repo";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

async function save(formData: FormData) {
  "use server";
  const heading = String(formData.get("heading") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const awards = String(formData.get("awards") ?? "")
    .split("\n")
    .map((a) => a.trim())
    .filter(Boolean);

  await repo.site.updateAbout(heading, body, awards);
  await repo.logAudit({
    action: "about.update",
    entity: "site",
    actorLabel: "owner (shared password)",
  });
  revalidatePath("/", "layout");
  redirect("/admin/about?saved=1");
}

export default async function AdminAbout({
  searchParams,
}: {
  searchParams: { saved?: string };
}) {
  const site = await getSite();
  return (
    <AdminShell>
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl uppercase">About / bio</h2>
        <p className="mt-1 text-char-800/80">
          This is the story on the About page. Keep it warm and in your voice.
        </p>

        {searchParams.saved && (
          <p className="mt-4 rounded-md bg-green-100 px-3 py-2 text-green-900">
            Saved.
          </p>
        )}

        <form action={save} className="mt-6 space-y-4">
          <Field label="Heading" name="heading" defaultValue={site.about.heading} />
          <div>
            <label className="text-sm font-semibold">Body (paragraphs)</label>
            <textarea
              name="body"
              rows={10}
              defaultValue={site.about.body}
              className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2 font-mono text-sm"
            />
            <p className="mt-1 text-xs text-char-800/60">
              Separate paragraphs with a blank line.
            </p>
          </div>
          <div>
            <label className="text-sm font-semibold">
              Awards (one per line)
            </label>
            <textarea
              name="awards"
              rows={5}
              defaultValue={(site.about.awards ?? []).join("\n")}
              className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
            />
          </div>
          <button className="rounded-md bg-ketchup-500 px-5 py-2.5 font-display uppercase text-cream-50 hover:bg-ketchup-600">
            Save about
          </button>
        </form>
      </div>
    </AdminShell>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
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
